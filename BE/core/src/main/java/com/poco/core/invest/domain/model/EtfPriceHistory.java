package com.poco.core.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "invest_etf_price_histories")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class EtfPriceHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "etf_product_id", nullable = false)
    private EtfProduct etfProduct;

    @Column(nullable = false)
    private LocalDate priceDate;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal closePrice;
}
