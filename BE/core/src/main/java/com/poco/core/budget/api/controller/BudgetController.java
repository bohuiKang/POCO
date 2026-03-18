package com.poco.core.budget.api.controller;

import com.poco.core.budget.api.request.BudgetRequest;
import com.poco.core.budget.api.response.BudgetStatusResponse;
import com.poco.core.budget.application.service.BudgetService;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Budget", description = "예산 관리 API")
@RestController
@RequestMapping("/api/v1/users/{userId}/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @Operation(summary = "월별 예산 설정", description = "특정 연월의 총 예산 금액을 설정하거나 수정합니다.")
    @PutMapping
    public BaseResponse<Void> setBudget(
            @PathVariable Long userId,
            @RequestBody BudgetRequest request) {
        budgetService.setBudget(userId, request);
        return BaseResponse.ok();
    }

    @Operation(summary = "월별 예산 현황 조회", description = "특정 연월의 전 카테고리 예산 대비 지출 현황을 조회합니다.")
    @GetMapping("/status")
    public BaseResponse<List<BudgetStatusResponse>> getBudgetStatuses(
            @PathVariable Long userId,
            @RequestParam String yearMonth) {
        return BaseResponse.ok(budgetService.getBudgetStatuses(userId, yearMonth));
    }
}
