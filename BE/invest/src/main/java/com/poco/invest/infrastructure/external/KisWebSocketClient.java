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
import java.util.concurrent.ConcurrentHashMap;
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

    private final Map<String, String> tickerToName = new ConcurrentHashMap<>();
    private WebSocketSession session;

    @PostConstruct
    public void connect() {
        try {
            // KIS 메시지 크기(1009 오류) 대응:
            // ContainerProvider 싱글톤이 아닌, 직접 생성한 컨테이너를 StandardWebSocketClient에 주입해야 적용됨
            jakarta.websocket.WebSocketContainer container =
                    jakarta.websocket.ContainerProvider.getWebSocketContainer();
            container.setDefaultMaxTextMessageBufferSize(16 * 1024 * 1024);   // 16MB
            container.setDefaultMaxBinaryMessageBufferSize(16 * 1024 * 1024); // 16MB

            StandardWebSocketClient client = new StandardWebSocketClient(container);
            client.execute(this, kisProperties.getWebsocketUrl());
        } catch (Exception e) {
            log.error("Failed to connect to KIS WebSocket", e);
        }
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        log.info("Successfully connected to KIS WebSocket");
        this.session = session;
        subscribeAll();
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, org.springframework.web.socket.CloseStatus status) {
        log.warn("KIS WebSocket connection closed: {}. Reconnecting in 5 seconds...", status);
        reconnect();
    }

    private void reconnect() {
        try {
            Thread.sleep(5000);
            connect();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }

    public void subscribeAll() {
        List<EtfProduct> products = etfProductRepository.findAll();
        if (products.isEmpty()) {
            log.warn("No ETF products found in DB to subscribe.");
            return;
        }
        log.info("Subscribing to {} ETF products from DB...", products.size());
        for (EtfProduct product : products) {
            tickerToName.put(product.getTicker(), product.getProductName());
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
            if (session != null && session.isOpen()) {
                session.sendMessage(new TextMessage(json));
                log.info("Requested subscription for ticker: {}", ticker);
            }
        } catch (Exception e) {
            log.error("Failed to subscribe to ticker: {}", ticker, e);
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        String payload = message.getPayload();
        
        // KIS real-time data format: Encrypt|TR_ID|Count|DataSegment
        // DataSegment fields are separated by '^'
        if (payload.startsWith("0") || payload.startsWith("1")) {
            String[] parts = payload.split("\\|");
            if (parts.length > 3 && "H0STCNT0".equals(parts[1])) {
                parseAndPublish(parts[3]);
            }
        } else {
            log.debug("Received non-data KIS message: {}", payload);
        }
    }

    private void parseAndPublish(String data) {
        String[] fields = data.split("\\^");
        if (fields.length > 5) {
            String ticker = fields[0];
            String stockName = tickerToName.getOrDefault(ticker, "Unknown");
            try {
                BigDecimal currentPrice = new BigDecimal(fields[2]);
                
                // Update Redis Cache (Price Source of Truth)
                priceCacheService.cachePrice(ticker, stockName, currentPrice);

                Map<String, Object> tick = new HashMap<>();
                tick.put("stockCode", ticker);
                tick.put("stockName", stockName);
                tick.put("currentPrice", currentPrice);
                tick.put("timestamp", LocalDateTime.now().toString());

                // Publish to Kafka for Python DE Server (MA, RSI, Sudden Fluctuation Detection)
                kafkaTemplate.send("stock-price-stream", ticker, tick);
                log.debug("Published price tick for {} ({}): {}", ticker, stockName, currentPrice);

                // [REMOVED] Sudden fluctuation detection alerting from Java. 
                // This is now the responsibility of the Python DE Server as per the new architecture.
            } catch (Exception e) {
                log.error("Error parsing KIS tick data for {}: {}", ticker, data, e);
            }
        }
    }
}
