package com.poco.core.budget.api.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Getter
@NoArgsConstructor
public class BudgetRequest {
    @NotNull
    private BigDecimal totalBudgetAmount;
    
    private Long salaryAmount;
    private Integer salaryDay;

    @NotNull
    private List<BudgetItemRequest> budgetItems;

    @Getter
    @NoArgsConstructor
    public static class BudgetItemRequest {
        @NotNull
        private Long mainCategoryId;
        @NotNull
        private BigDecimal allocatedAmount;
    }
}
