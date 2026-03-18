import com.poco.core.report.api.response.ReportItemResponse;
import com.poco.core.report.api.response.ReportResponse;
import com.poco.core.report.application.service.ReportService;
import com.poco.core.report.domain.model.Report;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@Tag(name = "Report", description = "리포트 관리 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;

    @Operation(summary = "리포트 목록 조회", description = "주간 현황 또는 월간 리포트 목록을 조회합니다.")
    @GetMapping("/users/{userId}/reports")
    public BaseResponse<List<ReportResponse>> getReports(
            @PathVariable Long userId,
            @RequestParam String reportType) {
        List<ReportResponse> reports = reportService.getReports(userId).stream()
                .map(r -> ReportResponse.builder()
                        .reportId("monthly-" + r.getReportYearMonth())
                        .reportType(r.getReportType())
                        .periodStartDate(r.getPeriodStartDate())
                        .periodEndDate(r.getPeriodEndDate())
                        .build())
                .collect(Collectors.toList());
        return BaseResponse.ok(reports);
    }

    @Operation(summary = "리포트 상세 조회", description = "특정 리포트의 상세 내역을 조회합니다.")
    @GetMapping("/reports/{reportId}")
    public BaseResponse<ReportResponse> getReportDetail(@PathVariable String reportId) {
        Report report = reportService.getReportById(reportId);
        return BaseResponse.ok(ReportResponse.builder()
                .reportId(reportId)
                .reportType(report.getReportType())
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
    public BaseResponse<List<ReportItemResponse>> getReportItems(@PathVariable String reportId) {
        return BaseResponse.ok(reportService.getReportItems(reportId));
    }
}
