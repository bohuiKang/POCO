package com.poco.invest.application.service;

import com.poco.invest.domain.model.EtfProduct;
import com.poco.invest.infrastructure.persistence.EtfProductRepository;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class PriceSimulationService {

    private final EtfProductRepository etfProductRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final PriceCacheService priceCacheService;

    // @Scheduled(fixedRate = 2000) // Disabled in favor of KIS Real-time feed
    public void simulatePriceMovement() {
        List<EtfProduct> products = etfProductRepository.findAll();
        for (EtfProduct product : products) {
            // Randomly move price by -0.1% to +0.1%
            BigDecimal currentPrice = product.getCurrentPrice();
            double changePercent = (Math.random() - 0.5) * 0.002;
            BigDecimal change = currentPrice.multiply(new BigDecimal(changePercent));
            BigDecimal newPrice = currentPrice.add(change).setScale(0, RoundingMode.HALF_UP);
            
            BigDecimal changeRate = newPrice.subtract(currentPrice)
                    .divide(currentPrice, 4, RoundingMode.HALF_UP)
                    .multiply(new BigDecimal("100"));

            product.updatePrice(newPrice, changeRate);
            etfProductRepository.save(product);

            // Publish to Kafka
            PriceTick tick = new PriceTick(
                    product.getTicker(),
                    newPrice,
                    changeRate,
                    LocalDateTime.now().toString()
            );
            
            kafkaTemplate.send("etf-price-ticks", product.getTicker(), tick);
            log.debug("Published price tick for {}: {}", product.getTicker(), newPrice);
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceTick {
        private String ticker;
        private BigDecimal currentPrice;
        private BigDecimal priceChangeRate;
        private String timestamp;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceAlert {
        private String ticker;
        private String alertType;
        private String message;
        private String timestamp;
    }
}
