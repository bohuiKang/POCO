package com.poco.core.budget.api.controller;

import com.poco.core.budget.api.request.BudgetRequest;
import com.poco.core.budget.api.response.*;
import com.poco.core.budget.application.service.BudgetService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Budget", description = "예산 관리 API")
@RestController
@RequestMapping("/api/v1/users/{userId}/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "월 예산 조회", description = "사용자의 특정 연월 예산 총액 및 항목 목록을 조회합니다.")
    @GetMapping
    public BaseResponse<BudgetResponse> getBudgetSummary(
            @PathVariable Long userId,
            @RequestParam String yearMonth) {
        return BaseResponse.ok(budgetService.getBudgetSummary(userId, yearMonth));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "월별 예산 설정", description = "특정 연월의 전체 예산을 설정하거나 수정합니다. 기존 내역이 있으면 교체됩니다.")
    @PutMapping("/{yearMonth}")
    public BaseResponse<BudgetUpdateResponse> setBudget(
            @PathVariable Long userId,
            @PathVariable String yearMonth,
            @RequestBody BudgetRequest request) {
        return BaseResponse.ok(budgetService.setBudget(userId, yearMonth, request));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "월 예산 항목 조회", description = "특정 연월의 상세 예산 항목 및 지출 현황 목록을 조회합니다.")
    @GetMapping("/{yearMonth}/budget-items")
    public BaseResponse<PaginationResponse<BudgetItemResponse>> getBudgetItems(
            @PathVariable Long userId,
            @PathVariable String yearMonth,
            Pageable pageable) {
        return BaseResponse.ok(budgetService.getBudgetItems(userId, yearMonth, pageable));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 예산 상태 요약 조회", description = "특정 연월의 예산 소진율, 위험도 등 요약 정보를 조회합니다.")
    @GetMapping("/status-summaries")
    public BaseResponse<BudgetStatusSummaryResponse> getBudgetStatusSummary(
            @PathVariable Long userId,
            @RequestParam String yearMonth) {
        return BaseResponse.ok(budgetService.getBudgetStatusSummary(userId, yearMonth));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "예산 비교 조회", description = "특정 연월의 예산 및 실지출을 전월과 비교합니다.")
    @GetMapping("/comparisons")
    public BaseResponse<BudgetComparisonResponse> getBudgetComparison(
            @PathVariable Long userId,
            @RequestParam String yearMonth) {
        return BaseResponse.ok(budgetService.getBudgetComparison(userId, yearMonth));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 카테고리별 소비 추이 조회", description = "특정 카테고리에 대한 과거 N개월간의 소비 추이를 조회합니다. 리포트의 막대 그래프용 데이터를 제공합니다.")
    @GetMapping("/categories/{categoryId}/trends")
    public BaseResponse<CategoryTrendResponse> getCategoryTrend(
            @PathVariable Long userId,
            @PathVariable Long categoryId,
            @RequestParam(defaultValue = "3") int months) {
        return BaseResponse.ok(budgetService.getCategoryTrend(userId, categoryId, months));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "예산 항목 수정", description = "특정 예산 항목의 할당 금액을 수정합니다.")
    @PatchMapping("/budget-items/{budgetItemId}")
    public BaseResponse<BudgetItemResponse> updateBudgetItem(
            @PathVariable Long userId,
            @PathVariable Long budgetItemId,
            @RequestBody Map<String, BigDecimal> body) {
        BigDecimal allocatedAmount = body.get("allocatedAmount");
        return BaseResponse.ok(budgetService.updateBudgetItem(userId, budgetItemId, allocatedAmount));
    }
}
