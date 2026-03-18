package com.poco.core.cardrecommendation.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class CardRecommendationResponse {
    private Long cardRecommendationId;
    private Long cardProductId;
    private String cardName;
    private String cardIssuer;
    private String cardImageUrl;
    private BigDecimal expectedMonthlySavings;
    private List<String> recommendedReasons;
}
