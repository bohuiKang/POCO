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
import java.util.ArrayList;
import java.util.List;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Entity
@Table(name = "card_products", schema = "bank_ledger")
public class CardProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_product_id")
    private Long cardProductId;

    @Column(name = "card_issuer_code", nullable = false, length = 30)
    private String cardIssuerCode;

    @Column(name = "card_issuer_name", nullable = false, length = 100)
    private String cardIssuerName;

    @Column(name = "card_name", nullable = false, length = 150)
    private String cardName;

    @Column(name = "card_type_code", nullable = false, length = 30)
    private String cardTypeCode;

    @Column(name = "card_type_name", nullable = false, length = 100)
    private String cardTypeName;

    @Column(name = "baseline_performance", nullable = false, precision = 15, scale = 2)
    private BigDecimal baselinePerformance;

    @Column(name = "max_benefit_limit", nullable = false, precision = 15, scale = 2)
    private BigDecimal maxBenefitLimit;

    @Column(name = "card_description")
    private String cardDescription;

    @Column(nullable = false, length = 30)
    private String status;

    @OneToMany(mappedBy = "cardProduct", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<CardProductBenefit> benefits = new ArrayList<>();

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @Builder
    private CardProduct(String cardIssuerCode, String cardIssuerName, String cardName,
                        String cardTypeCode, String cardTypeName,
                        BigDecimal baselinePerformance, BigDecimal maxBenefitLimit,
                        String cardDescription) {
        this.cardIssuerCode = cardIssuerCode;
        this.cardIssuerName = cardIssuerName;
        this.cardName = cardName;
        this.cardTypeCode = cardTypeCode;
        this.cardTypeName = cardTypeName;
        this.baselinePerformance = baselinePerformance != null ? baselinePerformance : BigDecimal.ZERO;
        this.maxBenefitLimit = maxBenefitLimit != null ? maxBenefitLimit : BigDecimal.ZERO;
        this.cardDescription = cardDescription;
        this.status = "ACTIVE";
    }

    public void update(String cardName, BigDecimal baselinePerformance,
                       BigDecimal maxBenefitLimit, String cardDescription, String status) {
        this.cardName = cardName;
        this.baselinePerformance = baselinePerformance;
        this.maxBenefitLimit = maxBenefitLimit;
        this.cardDescription = cardDescription;
        this.status = status;
    }

    public void addBenefit(CardProductBenefit benefit) {
        this.benefits.add(benefit);
    }
}
