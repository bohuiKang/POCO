package com.poco.core.budget.api.controller;

import com.poco.core.budget.api.response.BudgetAdjustmentResponse;
import com.poco.core.budget.application.service.BudgetService;
import com.poco.core.budget.domain.model.BudgetAdjustment;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Budget Adjustment", description = "예산 재조정 API")
@RestController
@RequiredArgsConstructor
public class BudgetAdjustmentController {

    private final BudgetService budgetService;

    @Operation(summary = "예산 재조정안 생성", description = "과소비 상태 분석을 통해 예산 재조정안을 생성합니다.")
    @PostMapping("/api/v1/budget-adjustments")
    public ResponseEntity<BaseResponse<BudgetAdjustment>> createAdjustment(
            @LoginUser Long userId,
            @RequestBody Map<String, String> body) {
        String yearMonth = body.get("yearMonth");
        String reasonType = body.get("reasonType");
        BudgetAdjustment adj = budgetService.createAdjustment(userId, yearMonth, reasonType);
        
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(adj.getBudgetAdjustmentId())
                .toUri();
        
        return ResponseEntity.created(location).body(BaseResponse.ok(adj));
    }

    @Operation(summary = "예산 재조정안 상세 조회", description = "특정 재조정안의 상세 내용을 조회합니다.")
    @GetMapping("/api/v1/budget-adjustments/{id}")
    public BaseResponse<BudgetAdjustment> getAdjustment(@PathVariable Long id) {
        return BaseResponse.ok(budgetService.getAdjustment(id));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "예산 재조정안 목록 조회", description = "사용자에게 제안된 예산 재조정 내역을 조회합니다.")
    @GetMapping("/api/v1/users/{userId}/budget-adjustments")
    public BaseResponse<List<BudgetAdjustmentResponse>> getAdjustments(
            @PathVariable Long userId,
            @RequestParam(required = false) String yearMonth) {
        return BaseResponse.ok(budgetService.getAdjustments(userId, yearMonth));
    }

    @Operation(summary = "예산 재조정안 상태 수정", description = "특정 재조정안을 확정(CONFIRMED)하거나 취소(DISMISSED)합니다.")
    @PatchMapping("/api/v1/budget-adjustments/{id}")
    public BaseResponse<BudgetAdjustment> updateAdjustmentStatus(
            @LoginUser Long userId,
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        BudgetAdjustment.AdjustmentStatus status = BudgetAdjustment.AdjustmentStatus.valueOf(body.get("status"));
        return BaseResponse.ok(budgetService.updateAdjustmentStatus(userId, id, status));
    }
}
