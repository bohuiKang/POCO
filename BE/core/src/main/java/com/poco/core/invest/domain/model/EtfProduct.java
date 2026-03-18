package com.poco.core.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "invest_etf_products")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class EtfProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long etfProductId;

    @Column(nullable = false, unique = true, length = 30)
    private String ticker;

    @Column(nullable = false, length = 150)
    private String productName;

    @Column(nullable = false, length = 50)
    private String market;

    @Column(nullable = false, length = 50)
    private String assetClass;
}
