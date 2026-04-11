package com.poco.core.report.api.response;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class ReportResponse {
    private String reportId;
    private String reportType;
    private String reportYearMonth;
    private LocalDate periodStartDate;
    private LocalDate periodEndDate;
    private BigDecimal totalIncome;
    private BigDecimal totalExpense;
    private BigDecimal remainingAmount;
    private String summaryText;
}
