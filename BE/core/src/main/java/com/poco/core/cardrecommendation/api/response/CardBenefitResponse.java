package com.poco.core.cardrecommendation.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@Builder
public class CardBenefitResponse {
    private Long cardProductBenefitId;
    private String itemCategory;
    private String title;
    private String content;
    private BigDecimal benefitRate;
}
