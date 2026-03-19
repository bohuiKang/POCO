package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class BudgetComparisonResponse {
    private String currentYearMonth;
    private BigDecimal currentSpentAmount;
    private BigDecimal currentTotalBudget;
    private String previousYearMonth;
    private BigDecimal previousSpentAmount;
    private BigDecimal previousTotalBudget;
    private BigDecimal spendDifference;
}
