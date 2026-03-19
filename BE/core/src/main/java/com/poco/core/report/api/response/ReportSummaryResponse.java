package com.poco.core.report.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ReportSummaryResponse {
    private String reportId;
    private String reportType;
    private String yearMonth;
}
