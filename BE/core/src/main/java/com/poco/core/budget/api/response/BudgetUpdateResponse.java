package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class BudgetUpdateResponse {
    private Long userId;
    private String yearMonth;
    private BigDecimal totalBudgetAmount;
    private LocalDateTime updatedAt;
}
