package com.poco.core.budget.api.controller;

import com.poco.core.budget.application.service.BudgetBurndownService;
import com.poco.core.budget.infrastructure.client.AiBurndownClient.AiBurndownResponse;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import com.poco.core.global.security.LoginUser;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Budget Burndown", description = "예산 소진 예측 API")
@RestController
@RequestMapping("/api/v1/users/{userId}/budget")
@RequiredArgsConstructor
public class BudgetBurndownController {

    private final BudgetBurndownService budgetBurndownService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 예산 소진 예측 조회", description = "AI 기반 카테고리별 예산 소진 예상일 및 위험도 분석을 조회합니다.")
    @GetMapping("/burndown")
    public BaseResponse<AiBurndownResponse> getBudgetBurndown(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @RequestParam String yearMonth) {
        
        AiBurndownResponse response = budgetBurndownService.predictBurndown(userId, yearMonth);
        return BaseResponse.ok(response);
    }
}
