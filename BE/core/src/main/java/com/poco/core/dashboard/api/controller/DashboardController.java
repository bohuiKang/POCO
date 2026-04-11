package com.poco.core.dashboard.api.controller;

import com.poco.core.dashboard.api.response.DashboardResponse;
import com.poco.core.dashboard.application.service.DashboardService;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Dashboard", description = "홈 대시보드 요약 API")
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 홈 대시보드 요약 조회", description = "홈 화면에 필요한 주거래 계좌, 예산 칩, 현재 위험도, 최근 알림을 한 번에 조회합니다.")
    @GetMapping("/{userId}/dashboard-summaries")
    public BaseResponse<DashboardResponse> getDashboardSummary(
            @PathVariable Long userId,
            @RequestParam(required = false) String yearMonth) {
        return BaseResponse.ok(dashboardService.getDashboardSummary(userId, yearMonth));
    }
}
