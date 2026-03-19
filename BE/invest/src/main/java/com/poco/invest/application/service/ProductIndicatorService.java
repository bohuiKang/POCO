package com.poco.invest.application.service;

import com.poco.invest.domain.model.EtfPriceHistory;
import com.poco.invest.domain.model.EtfProduct;
import com.poco.invest.infrastructure.persistence.EtfPriceHistoryRepository;
import com.poco.invest.infrastructure.persistence.EtfProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductIndicatorService {

    private final EtfProductRepository etfProductRepository;
    private final EtfPriceHistoryRepository etfPriceHistoryRepository;

    @Transactional
    public void calculateIndicators(Long etfProductId) {
        EtfProduct product = etfProductRepository.findById(etfProductId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + etfProductId));

        // Fetch last 120 price points
        List<EtfPriceHistory> history = etfPriceHistoryRepository.findByEtfProductIdOrderByPriceDateDesc(
                etfProductId, PageRequest.of(0, 120));

        List<BigDecimal> prices = history.stream()
                .map(EtfPriceHistory::getPrice)
                .collect(Collectors.toList());

        BigDecimal ma5 = calculateMA(prices, 5);
        BigDecimal ma20 = calculateMA(prices, 20);
        BigDecimal ma60 = calculateMA(prices, 60);
        BigDecimal ma120 = calculateMA(prices, 120);
        BigDecimal rsi14 = calculateRSI(prices, 14);

        product.updateIndicators(rsi14, ma5, ma20, ma60, ma120);
    }

    private BigDecimal calculateMA(List<BigDecimal> prices, int window) {
        if (prices.size() < window) return null;
        BigDecimal sum = BigDecimal.ZERO;
        for (int i = 0; i < window; i++) {
            sum = sum.add(prices.get(i));
        }
        return sum.divide(new BigDecimal(window), 2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateRSI(List<BigDecimal> prices, int period) {
        if (prices.size() < period + 1) return null;
        
        // Simplified RSI calculation for demo/MVP
        // In real world, use Wilder's Smoothing
        BigDecimal gains = BigDecimal.ZERO;
        BigDecimal losses = BigDecimal.ZERO;

        for (int i = 0; i < period; i++) {
            // history is desc, so recent is at index 0
            // change = price(i) - price(i+1)
            BigDecimal diff = prices.get(i).subtract(prices.get(i + 1));
            if (diff.compareTo(BigDecimal.ZERO) > 0) {
                gains = gains.add(diff);
            } else {
                losses = losses.add(diff.abs());
            }
        }

        if (losses.compareTo(BigDecimal.ZERO) == 0) return new BigDecimal("100.00");
        
        BigDecimal rs = gains.divide(losses, 4, RoundingMode.HALF_UP);
        return new BigDecimal("100").subtract(
                new BigDecimal("100").divide(BigDecimal.ONE.add(rs), 2, RoundingMode.HALF_UP)
        );
    }
}
