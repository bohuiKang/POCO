package com.poco.invest.infrastructure.external;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.poco.invest.application.service.KisAuthService;
import com.poco.invest.application.service.PriceCacheService;
import com.poco.invest.common.config.KisProperties;
import com.poco.invest.domain.model.EtfProduct;
import com.poco.invest.infrastructure.persistence.EtfProductRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class KisWebSocketClient extends TextWebSocketHandler {

    private final KisProperties kisProperties;
    private final KisAuthService kisAuthService;
    private final EtfProductRepository etfProductRepository;
    private final PriceCacheService priceCacheService;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private WebSocketSession session;

    @PostConstruct
    public void connect() {
        try {
            StandardWebSocketClient client = new StandardWebSocketClient();
            client.execute(this, kisProperties.getWebsocketUrl()).get();
        } catch (Exception e) {
            log.error("Failed to connect to KIS WebSocket", e);
        }
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        this.session = session;
        log.info("Connected to KIS WebSocket. Starting subscriptions...");
        subscribeAll();
    }

    public void subscribeAll() {
        List<EtfProduct> products = etfProductRepository.findAll();
        for (EtfProduct product : products) {
            subscribe(product.getTicker());
        }
    }

    private void subscribe(String ticker) {
        try {
            String approvalKey = kisAuthService.getApprovalKey();
            if (approvalKey == null) return;

            Map<String, Object> request = new HashMap<>();
            Map<String, Object> header = new HashMap<>();
            header.put("approval_key", approvalKey);
            header.put("custtype", "P");
            header.put("tr_type", "1");
            header.put("content-type", "utf-8");

            Map<String, Object> body = new HashMap<>();
            Map<String, Object> input = new HashMap<>();
            input.put("tr_id", "H0STCNT0");
            input.put("tr_key", ticker);
            body.put("input", input);

            request.put("header", header);
            request.put("body", body);

            String json = objectMapper.writeValueAsString(request);
            session.sendMessage(new TextMessage(json));
            log.info("Requested subscription for ticker: {}", ticker);
        } catch (Exception e) {
            log.error("Failed to subscribe to ticker: {}", ticker, e);
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String payload = message.getPayload();
        log.debug("Received KIS message: {}", payload);

        if (payload.startsWith("0") || payload.startsWith("1")) {
            // Real-time data usually starts with '0' or '1' (encrypted vs plain)
            // Format: tr_id|ticker|data_count|pipe_delimited_data
            String[] parts = payload.split("\\|");
            if (parts.length > 3 && "H0STCNT0".equals(parts[0])) {
                parseAndPublish(parts[1], parts[3]);
            }
        }
    }

    private void parseAndPublish(String ticker, String data) {
        // Data format: Ticker|Time|Price|Sign|Change|Rate|...
        // We need Price (index 2) and Rate (index 5)
        String[] fields = data.split("\\^");
        if (fields.length > 5) {
            try {
                BigDecimal currentPrice = new BigDecimal(fields[2]);
                BigDecimal changeRate = new BigDecimal(fields[5]);

                // Update Redis Cache (F2)
                priceCacheService.cachePrice(ticker, currentPrice);

                Map<String, Object> tick = new HashMap<>();
                tick.put("stockCode", ticker);
                tick.put("currentPrice", currentPrice);
                // Note: stockName is optional in Python, but we can add it for completeness
                tick.put("timestamp", LocalDateTime.now().toString());

                kafkaTemplate.send("stock-price-stream", ticker, tick);
                log.debug("Published KIS tick for Python/Core: {} ({}%)", ticker, currentPrice, changeRate);

                // Sudden fluctuation detection (F4/F7)
                if (changeRate.abs().compareTo(new BigDecimal("0.5")) > 0) {
                    String type = changeRate.compareTo(BigDecimal.ZERO) > 0 ? "SURGE" : "PLUMMET";
                    String message = String.format("[%s] 급격한 가격 %s 감지! 현재가: %s (%s%%)",
                            ticker, type.equals("SURGE") ? "상승" : "하락", currentPrice, changeRate);
                    
                    Map<String, Object> alert = new HashMap<>();
                    alert.put("ticker", ticker);
                    alert.put("alertType", type);
                    alert.put("message", message);
                    alert.put("timestamp", LocalDateTime.now().toString());
                    
                    kafkaTemplate.send("price-alerts", ticker, alert);
                    log.info("Published real-time price alert for {}: {}", ticker, message);
                }
            } catch (Exception e) {
                log.error("Error parsing KIS tick data for {}: {}", ticker, data, e);
            }
        }
    }
}
