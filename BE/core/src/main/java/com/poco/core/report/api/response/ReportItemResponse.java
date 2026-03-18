package com.poco.core.report.api.response;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ReportItemResponse {
    private Long reportItemId;
    private String itemCategory;
    private String title;
    private String content;
}
