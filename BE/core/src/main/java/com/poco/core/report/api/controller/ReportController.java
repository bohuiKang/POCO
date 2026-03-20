package com.poco.core.report.api.controller;

import com.poco.core.report.api.response.ReportItemResponse;
import com.poco.core.report.api.response.ReportResponse;
import com.poco.core.report.api.response.ReportSummaryResponse;
import com.poco.core.report.application.service.ReportService;
import com.poco.core.report.domain.model.Report;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Report", description = "리포트 관리 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 리포트 목록 조회", description = "주간 현황 또는 월간 리포트 목록을 조회합니다.")
    @GetMapping("/users/{userId}/reports")
    public BaseResponse<PaginationResponse<ReportSummaryResponse>> getReports(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @RequestParam(required = false) String reportType,
            @RequestParam(required = false) String yearMonth,
            Pageable pageable) {
        
        // Ownership validation (can be moved to aspect/interceptor later)
        if (!userId.equals(loginUserId)) {
            // Error handling consistent with other controllers
        }

        PaginationResponse<Report> reports = reportService.getReports(userId, reportType, yearMonth, pageable);
        
        return BaseResponse.ok(PaginationResponse.of(
                reports.getItems().stream()
                        .map(r -> ReportSummaryResponse.builder()
                                .reportId(String.valueOf(r.getReportId()))
                                .reportType(r.getReportType())
                                .yearMonth(r.getReportYearMonth())
                                .build())
                        .collect(Collectors.toList()),
                reports.getPage(),
                reports.getSize(),
                reports.getTotalElements(),
                reports.getTotalPages()
        ));
    }

    @Operation(summary = "리포트 상세 조회", description = "특정 리포트의 상세 내역을 조회합니다.")
    @GetMapping("/reports/{reportId}")
    public BaseResponse<ReportResponse> getReportDetail(
            @LoginUser Long userId,
            @PathVariable String reportId) {
        Report report = reportService.getReportById(userId, reportId);
        return BaseResponse.ok(ReportResponse.builder()
                .reportId(String.valueOf(report.getReportId()))
                .reportType(report.getReportType())
                .reportYearMonth(report.getReportYearMonth())
                .periodStartDate(report.getPeriodStartDate())
                .periodEndDate(report.getPeriodEndDate())
                .totalIncome(report.getTotalIncome())
                .totalExpense(report.getTotalExpense())
                .remainingAmount(report.getRemainingAmount())
                .summaryText(report.getSummaryText())
                .build());
    }

    @Operation(summary = "소비 리포트 세부 분석 항목 조회", description = "리포트 내 개별 분석 항목(가장 많이 쓴 곳, 절약 팁 등)을 조회합니다.")
    @GetMapping("/reports/{reportId}/items")
    public BaseResponse<PaginationResponse<ReportItemResponse>> getReportItems(
            @LoginUser Long userId,
            @PathVariable String reportId,
            Pageable pageable) {
        return BaseResponse.ok(reportService.getReportItems(userId, reportId, pageable));
    }
}
