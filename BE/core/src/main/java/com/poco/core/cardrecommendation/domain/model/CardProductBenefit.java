package com.poco.core.cardrecommendation.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "card_product_benefits", schema = "poco_core")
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

    @Column(nullable = false, length = 150)
    private String benefitName;          // benefit_name

    @Column(nullable = false, length = 100)
    private String benefitCategoryName;  // benefit_category_name

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal discountRate;     // discount_rate (0.0 ~ 100.0)

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal benefitLimitAmount; // benefit_limit_amount

    @Column(columnDefinition = "TEXT")
    private String rawDescription;       // raw_description

    @Column(columnDefinition = "TEXT")
    private String benefitSummary;       // benefit_summary
}
