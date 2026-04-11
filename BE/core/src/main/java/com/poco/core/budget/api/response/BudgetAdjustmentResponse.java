package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class BudgetAdjustmentResponse {
    private Long budgetAdjustmentId;
    private String reasonType;
    private String status;
}
