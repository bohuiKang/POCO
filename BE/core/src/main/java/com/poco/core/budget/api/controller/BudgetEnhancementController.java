package com.poco.core.budget.api.controller;

import com.poco.core.budget.api.request.BudgetRecommendationRequest;
import com.poco.core.budget.api.response.BudgetRecommendationResponse;
import com.poco.core.budget.api.response.BudgetAdjustmentResponse;
import com.poco.core.budget.application.service.BudgetRecommendationService;
import com.poco.core.budget.application.service.BudgetAdjustmentService;
import com.poco.core.global.model.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Budget Management Enhancement", description = "예산 추천 및 재조정 관련 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class BudgetEnhancementController {

    private final BudgetRecommendationService budgetRecommendationService;
    private final BudgetAdjustmentService budgetAdjustmentService;

    @Operation(summary = "예산 추천안 생성", description = "소비 패턴을 분석하여 초기/차월 예산 추천안을 생성합니다.")
    @PostMapping("/budget-recommendations")
    public BaseResponse<BudgetRecommendationResponse> createRecommendation(@RequestBody BudgetRecommendationRequest request) {
        return BaseResponse.ok(budgetRecommendationService.createRecommendation(request));
    }

    @Operation(summary = "예산 재조정안 목록 조회", description = "사용자에게 제안된 예산 재조정 내역을 조회합니다.")
    @GetMapping("/users/{userId}/budget-adjustments")
    public BaseResponse<List<BudgetAdjustmentResponse>> getAdjustments(
            @PathVariable Long userId,
            @RequestParam(required = false) String yearMonth) {
        return BaseResponse.ok(budgetAdjustmentService.getAdjustments(userId, yearMonth));
    }
}
