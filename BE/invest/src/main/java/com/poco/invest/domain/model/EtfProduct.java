package com.poco.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "etf_products", schema = "invest")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class EtfProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "etf_product_id")
    private Long id;

    @Column(nullable = false, unique = true)
    private String ticker;

    @Column(nullable = false)
    private String productName;

    private String market;

    private String assetClass;

    private BigDecimal currentPrice;

    private BigDecimal priceChangeRate;

    private BigDecimal rsi14;

    private BigDecimal ma5;

    private BigDecimal ma20;

    private BigDecimal ma60;

    private BigDecimal ma120;

    private LocalDateTime lastUpdatedAt;

    public void updateIndicators(BigDecimal rsi14, BigDecimal ma5, BigDecimal ma20, BigDecimal ma60, BigDecimal ma120) {
        this.rsi14 = rsi14;
        this.ma5 = ma5;
        this.ma20 = ma20;
        this.ma60 = ma60;
        this.ma120 = ma120;
        this.lastUpdatedAt = LocalDateTime.now();
    }
    
    public void updatePrice(BigDecimal currentPrice, BigDecimal priceChangeRate) {
        this.currentPrice = currentPrice;
        this.priceChangeRate = priceChangeRate;
        this.lastUpdatedAt = LocalDateTime.now();
    }
}
