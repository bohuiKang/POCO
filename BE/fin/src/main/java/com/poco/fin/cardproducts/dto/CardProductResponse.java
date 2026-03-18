package com.poco.fin.cardproducts.dto;

import com.poco.fin.cardproducts.domain.CardProduct;
import com.poco.fin.cardproducts.domain.CardProductBenefit;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

public record CardProductResponse(
        Long cardProductId,
        String cardIssuerCode,
        String cardIssuerName,
        String cardName,
        String cardTypeCode,
        String cardTypeName,
        BigDecimal baselinePerformance,
        BigDecimal maxBenefitLimit,
        String cardDescription,
        String status,
        List<BenefitResponse> benefits,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static CardProductResponse from(CardProduct p) {
        return new CardProductResponse(
                p.getCardProductId(),
                p.getCardIssuerCode(),
                p.getCardIssuerName(),
                p.getCardName(),
                p.getCardTypeCode(),
                p.getCardTypeName(),
                p.getBaselinePerformance(),
                p.getMaxBenefitLimit(),
                p.getCardDescription(),
                p.getStatus(),
                p.getBenefits().stream().map(BenefitResponse::from).toList(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }

    public record BenefitResponse(
            Long cardProductBenefitId,
            String benefitName,
            String benefitCategoryName,
            BigDecimal discountRate,
            BigDecimal benefitLimitAmount,
            String conditionText,
            Integer displayOrder
    ) {
        public static BenefitResponse from(CardProductBenefit b) {
            return new BenefitResponse(
                    b.getCardProductBenefitId(),
                    b.getBenefitName(),
                    b.getBenefitCategoryName(),
                    b.getDiscountRate(),
                    b.getBenefitLimitAmount(),
                    b.getConditionText(),
                    b.getDisplayOrder()
            );
        }
    }
}
