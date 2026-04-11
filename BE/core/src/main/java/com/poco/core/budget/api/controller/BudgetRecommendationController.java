package com.poco.core.budget.api.controller;

import com.poco.core.budget.api.request.BudgetRecommendationRequest;
import com.poco.core.budget.application.service.BudgetService;
import com.poco.core.budget.domain.model.BudgetRecommendation;
import com.poco.core.distribution.application.service.BudgetDistributionService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import java.util.Map;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Budget Recommendation", description = "예산 추천 API")
@RestController
@RequiredArgsConstructor
@Slf4j
public class BudgetRecommendationController {

    private final BudgetService budgetService;
    private final BudgetDistributionService budgetDistributionService;

    @Operation(summary = "✨ 예산 추천안 생성", description = "AI 분석 서버와 통계 데이터를 바탕으로 맞춤형 예산 추천안을 생성합니다.")
    @PostMapping("/api/v1/budget-recommendations")
    public ResponseEntity<BaseResponse<BudgetRecommendation>> createRecommendation(
            @LoginUser Long userId,
            @RequestBody BudgetRecommendationRequest dto) {
        // AI 기반의 정교한 예산 추천 프로세스 시작 (동기식)
        BudgetRecommendation rec = budgetService.createAiRecommendation(userId, dto.getYearMonth());

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(rec.getBudgetRecommendationId())
                .toUri();

        return ResponseEntity.status(HttpStatus.CREATED).location(location).body(BaseResponse.ok(rec));
    }

    @Operation(summary = "✨ 예산 추천안 수동 조절 (전체 교체)", description = "AI가 추천한 예산 항목들을 사용자가 수동으로 조절한 결과로 교체합니다. (RESTful PUT)")
    @PutMapping("/api/v1/budget-recommendations/{id}/items")
    public BaseResponse<BudgetRecommendation> updateRecommendationItems(
            @LoginUser Long userId,
            @PathVariable Long id,
            @RequestBody List<Map<String, Object>> items) {
        // 전체 항목을 새로운 리스트로 교체하여 수동 조절 내역을 반영함
        return BaseResponse.ok(budgetService.updateRecommendationItems(userId, id, items));
    }

    @Operation(summary = "✨ 예산 추천안 최종 확정", description = "수동 조절이 완료된 추천안을 현재 월의 실제 예산(Budget)으로 확정하여 저장합니다.")
    @PostMapping("/api/v1/budget-recommendations/{id}/confirm")
    public BaseResponse<Void> confirmRecommendation(
            @LoginUser Long userId,
            @PathVariable Long id) {
        // 1. finalizeBudget() 트랜잭션 완료 후 커밋
        budgetService.finalizeBudget(userId, id);
        // 2. 커밋 완료 후 새 트랜잭션에서 초기 분배 이체 실행
        //    (finalizeBudget 내부에서 호출하면 mainCategoryId가 커밋 전이라 분배 대상이 없음)
        try {
            budgetDistributionService.executeInitialDistribution(userId);
        } catch (Exception e) {
            log.warn("온보딩 초기 분배 이체 실패 (무시하고 진행) - userId: {}, reason: {}", userId, e.getMessage());
        }
        return BaseResponse.ok(null);
    }

    @Operation(summary = "예산 추천안 상세 조회", description = "특정 추천안의 상세 내용을 조회합니다.")
    @GetMapping("/api/v1/budget-recommendations/{id}")
    public BaseResponse<BudgetRecommendation> getRecommendation(@PathVariable Long id) {
        return BaseResponse.ok(budgetService.getRecommendation(id));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "사용자 예산 추천 목록 조회", description = "사용자의 과거 생성된 추천안 목록을 조회합니다.")
    @GetMapping("/api/v1/users/{userId}/budget-recommendations")
    public BaseResponse<PaginationResponse<BudgetRecommendation>> getRecommendations(
            @PathVariable Long userId,
            Pageable pageable) {
        return BaseResponse.ok(budgetService.getRecommendations(userId, pageable));
    }
}
