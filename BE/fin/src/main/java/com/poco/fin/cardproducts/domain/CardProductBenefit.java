package com.poco.fin.cardproducts.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Entity
@Table(name = "card_product_benefits", schema = "bank_ledger")
public class CardProductBenefit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_product_benefit_id")
    private Long cardProductBenefitId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_product_id", nullable = false)
    private CardProduct cardProduct;

    @Column(name = "benefit_name", nullable = false, length = 150)
    private String benefitName;

    @Column(name = "benefit_category_name", nullable = false, length = 100)
    private String benefitCategoryName;

    @Column(name = "discount_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal discountRate;

    @Column(name = "benefit_limit_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal benefitLimitAmount;

    @Column(name = "condition_text")
    private String conditionText;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @Builder
    private CardProductBenefit(CardProduct cardProduct, String benefitName, String benefitCategoryName,
                               BigDecimal discountRate, BigDecimal benefitLimitAmount,
                               String conditionText, Integer displayOrder) {
        this.cardProduct = cardProduct;
        this.benefitName = benefitName;
        this.benefitCategoryName = benefitCategoryName;
        this.discountRate = discountRate;
        this.benefitLimitAmount = benefitLimitAmount != null ? benefitLimitAmount : BigDecimal.ZERO;
        this.conditionText = conditionText;
        this.displayOrder = displayOrder != null ? displayOrder : 0;
    }
}
