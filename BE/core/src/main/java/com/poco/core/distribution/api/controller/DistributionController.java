package com.poco.core.distribution.api.controller;

import com.poco.core.distribution.application.service.BudgetDistributionService;
import com.poco.core.distribution.domain.model.BudgetDistributionProposal;
import com.poco.core.distribution.domain.model.BudgetDistributionProposalItem;
import com.poco.core.distribution.domain.repository.BudgetDistributionProposalRepository;
import com.poco.core.global.response.BaseResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/users/{userId}/distribution")
@RequiredArgsConstructor
public class DistributionController {

    private final BudgetDistributionService distributionService;
    private final BudgetDistributionProposalRepository proposalRepository;

    /** 현재 대기 중인 분배 제안 조회 */
    @GetMapping("/proposal")
    public ResponseEntity<?> getPendingProposal(@PathVariable Long userId) {
        String yearMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));
        return proposalRepository
                .findTopByUserIdAndYearMonthAndStatusOrderByCreatedAtDesc(userId, yearMonth, "PENDING")
                .map(p -> ResponseEntity.ok(BaseResponse.ok(toResponse(p))))
                .orElse(ResponseEntity.ok(BaseResponse.ok(null)));
    }

    /** 제안 확인 → 이체 실행 */
    @PostMapping("/proposal/{proposalId}/confirm")
    public ResponseEntity<?> confirm(
            @PathVariable Long userId,
            @PathVariable Long proposalId,
            @RequestBody(required = false) Map<String, Boolean> payload) {

        boolean skipSweep = payload != null && Boolean.TRUE.equals(payload.get("skipSweep"));
        Map<String, Integer> result = distributionService.confirm(userId, proposalId, skipSweep);
        return ResponseEntity.ok(BaseResponse.ok(Map.of(
                "message", "분배가 완료되었습니다.",
                "success", result.get("success"),
                "failed",  result.get("failed"),
                "skipped", result.get("skipped")
        )));
    }

    /** 제안 취소 */
    @PostMapping("/proposal/{proposalId}/cancel")
    public ResponseEntity<?> cancel(@PathVariable Long userId, @PathVariable Long proposalId) {
        distributionService.cancel(userId, proposalId);
        return ResponseEntity.ok(BaseResponse.ok("취소되었습니다."));
    }

    private Map<String, Object> toResponse(BudgetDistributionProposal p) {
        // 스윕 식별자: categoryLabel 한글 문자열 비교는 공식적으로 여기서만 한다.
        // FE는 isSweepItem 불리언으로만 판단하며, categoryLabel에 의존하지 않는다.
        final String SWEEP_LABEL = "여유 자금 (스윕)";
        List<Map<String, Object>> items = p.getItems().stream()
                .map(item -> {
                    boolean isSweep = SWEEP_LABEL.equals(item.getCategoryLabel());
                    return Map.<String, Object>of(
                            "accountNo",    item.getAccountNo(),
                            "accountName",  item.getAccountName(),
                            "bankName",     item.getBankName(),
                            "amount",       item.getAmount(),
                            "categoryLabel",item.getCategoryLabel(),
                            "isSweepItem",  isSweep
                    );
                })
                .collect(Collectors.toList());

        return Map.of(
                "proposalId",   p.getProposalId(),
                "yearMonth",    p.getYearMonth(),
                "salaryAmount", p.getSalaryAmount(),
                "status",       p.getStatus(),
                "items",        items,
                "createdAt",    p.getCreatedAt().toString()
        );
    }
}
