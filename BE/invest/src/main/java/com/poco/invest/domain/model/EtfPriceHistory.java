package com.poco.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "etf_price_histories", schema = "invest")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class EtfPriceHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "etf_price_history_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "etf_product_id")
    private EtfProduct etfProduct;

    @Column(name = "close_price", nullable = false)
    private BigDecimal price;

    private BigDecimal changeAmount;

    private BigDecimal changeRate;

    @Column(name = "price_date", nullable = false)
    private LocalDate priceDate;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
}
