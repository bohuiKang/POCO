package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class BudgetStatusSummaryResponse {
    private String yearMonth;
    private String overspendingRiskLevel;
    private BigDecimal remainingAmount;
    private List<TopCategoryBenefit> topCategories;

    @Getter
    @Builder
    public static class TopCategoryBenefit {
        private Long mainCategoryId;
        private BigDecimal spentAmount;
    }
}
