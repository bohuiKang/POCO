package com.poco.core.cardrecommendation.api.response;

import lombok.Builder;
import lombok.Getter;
import java.util.List;

@Getter
@Builder
public class CardProductDetailResponse {
    private Long cardProductId;
    private String cardName;
    private String issuerName;
    private String cardImageUrl;
    private Integer baselinePerformance;
}
