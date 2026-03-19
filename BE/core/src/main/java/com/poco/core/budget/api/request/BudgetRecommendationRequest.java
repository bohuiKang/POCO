package com.poco.core.budget.api.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class BudgetRecommendationRequest {
    private Long userId;
    private String scope;
    private String yearMonth;
}
