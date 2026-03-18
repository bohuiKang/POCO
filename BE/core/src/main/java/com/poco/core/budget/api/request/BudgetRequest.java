package com.poco.core.budget.api.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Getter
@NoArgsConstructor
public class BudgetRequest {
    @NotBlank
    private String budgetYearMonth; // YYYYMM
    @NotNull
    private Long mainCategoryId;
    @NotNull
    private BigDecimal totalAmount;
}
