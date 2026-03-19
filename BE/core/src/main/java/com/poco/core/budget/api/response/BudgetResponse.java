package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class BudgetResponse {
    private Long userId;
    private String yearMonth;
    private BigDecimal totalBudgetAmount;
    private List<BudgetItemResponse> budgetItems;

    @Getter
    @Builder
    public static class BudgetItemResponse {
        private Long budgetItemId;
        private Long mainCategoryId;
        private BigDecimal allocatedAmount;
        private BigDecimal spentAmount; // Optional for some views
    }
}
