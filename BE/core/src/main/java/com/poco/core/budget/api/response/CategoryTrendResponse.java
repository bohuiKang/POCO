package com.poco.core.budget.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class CategoryTrendResponse {
    private Long mainCategoryId;
    private String categoryName;
    private List<MonthTrend> trends;

    @Getter
    @Builder
    public static class MonthTrend {
        private String yearMonth;
        private BigDecimal spentAmount;
    }
}
