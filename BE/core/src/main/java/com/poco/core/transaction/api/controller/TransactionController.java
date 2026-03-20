package com.poco.core.transaction.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.transaction.api.response.TransactionDetailResponse;
import com.poco.core.transaction.api.response.TransactionResponse;
import com.poco.core.transaction.application.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Transaction", description = "금융 거래 내역 조회 API")
@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "전체 거래 내역 조회", description = "사용자의 전체 계좌 및 카드 거래 내역을 최신순으로 조회합니다.")
    @GetMapping("/users/{userId}")
    public BaseResponse<PaginationResponse<TransactionResponse>> getAllTransactions(
            @PathVariable Long userId,
            Pageable pageable) {
        List<TransactionResponse> allTransactions = transactionService.getTransactions(userId);
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), allTransactions.size());
        
        List<TransactionResponse> items = allTransactions.subList(Math.max(0, Math.min(start, allTransactions.size())), end);
        return BaseResponse.ok(PaginationResponse.of(items, pageable, allTransactions.size()));
    }

    @Operation(summary = "거래 상세 조회", description = "특정 거래의 상세 정보와 분류 결과를 조회합니다.")
    @GetMapping("/{transactionId}")
    public BaseResponse<TransactionDetailResponse> getTransactionDetail(@PathVariable Long transactionId) {
        return BaseResponse.ok(transactionService.getTransactionDetail(transactionId));
    }
}
