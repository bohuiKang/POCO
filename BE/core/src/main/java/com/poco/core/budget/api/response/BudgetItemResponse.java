package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class BudgetItemResponse {
    private Long budgetItemId;
    private Long mainCategoryId;
    private BigDecimal allocatedAmount;
    private BigDecimal spentAmount;
}
