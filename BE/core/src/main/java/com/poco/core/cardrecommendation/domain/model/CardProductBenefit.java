package com.poco.core.cardrecommendation.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "card_product_benefits")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class CardProductBenefit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cardProductBenefitId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_product_id")
    private CardProduct cardProduct;

    @Column(nullable = false)
    private Long mainCategoryId;

    @Column(nullable = false, length = 20)
    private String benefitType; // DISCOUNT, POINT

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal benefitRate; // 0.05 (5%)

    @Column(length = 100)
    private String benefitDescription;
}
