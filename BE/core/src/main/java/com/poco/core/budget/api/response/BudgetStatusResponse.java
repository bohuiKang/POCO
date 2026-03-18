package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class BudgetStatusResponse {
    private String budgetYearMonth;
    private Long mainCategoryId;
    private BigDecimal totalBudgetAmount;
    private BigDecimal currentSpentAmount;
    private BigDecimal remainingAmount;
    private Double spentPercentage;
    private String statusMessage; // "적절", "위험" 등
}
