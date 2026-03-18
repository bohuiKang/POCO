package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class BudgetRecommendationResponse {
    private Long budgetRecommendationId;
    private String scope;
    private String yearMonth;
    private Integer itemCount;
}
