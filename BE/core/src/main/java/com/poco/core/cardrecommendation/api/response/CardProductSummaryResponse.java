package com.poco.core.cardrecommendation.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CardProductSummaryResponse {
    private Long cardProductId;
    private String cardName;
    private String issuerName;
}
