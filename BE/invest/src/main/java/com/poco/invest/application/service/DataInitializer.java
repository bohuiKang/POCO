package com.poco.invest.application.service;

import com.poco.invest.domain.model.EtfPriceHistory;
import com.poco.invest.domain.model.EtfProduct;
import com.poco.invest.infrastructure.persistence.EtfPriceHistoryRepository;
import com.poco.invest.infrastructure.persistence.EtfProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer {

    private final EtfProductRepository etfProductRepository;
    private final EtfPriceHistoryRepository etfPriceHistoryRepository;
    private final ProductIndicatorService productIndicatorService;

    @EventListener(ApplicationReadyEvent.class)
    public void init() {
        if (etfProductRepository.count() > 0) return;

        EtfProduct kodex200 = etfProductRepository.save(EtfProduct.builder()
                .ticker("069500")
                .productName("KODEX 200")
                .market("KOSPI")
                .assetClass("Equity")
                .currentPrice(new BigDecimal("35600"))
                .priceChangeRate(new BigDecimal("0.5"))
                .build());

        EtfProduct tiger200 = etfProductRepository.save(EtfProduct.builder()
                .ticker("102110")
                .productName("TIGER 200")
                .market("KOSPI")
                .assetClass("Equity")
                .currentPrice(new BigDecimal("35500"))
                .priceChangeRate(new BigDecimal("0.4"))
                .build());

        seedPriceHistory(kodex200);
        seedPriceHistory(tiger200);
        
        productIndicatorService.calculateIndicators(kodex200.getId());
        productIndicatorService.calculateIndicators(tiger200.getId());
    }

    private void seedPriceHistory(EtfProduct product) {
        List<EtfPriceHistory> histories = new ArrayList<>();
        BigDecimal price = product.getCurrentPrice();
        for (int i = 0; i < 150; i++) {
            price = price.add(new BigDecimal((Math.random() - 0.5) * 200));
            histories.add(EtfPriceHistory.builder()
                    .etfProduct(product)
                    .price(price.setScale(0, java.math.RoundingMode.HALF_UP))
                    .changeAmount(new BigDecimal("100"))
                    .changeRate(new BigDecimal("0.3"))
                    .priceDate(java.time.LocalDate.now().minusDays(i))
                    .build());
        }
        etfPriceHistoryRepository.saveAll(histories);
    }
}
