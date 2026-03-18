package com.poco.core.transaction.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.transaction.api.response.TransactionResponse;
import com.poco.core.transaction.application.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Transaction", description = "금융 거래 내역 조회 API")
@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @Operation(summary = "전체 거래 내역 조회", description = "사용자의 전체 계좌 및 카드 거래 내역을 최신순으로 조회합니다.")
    @GetMapping("/users/{userId}")
    public BaseResponse<List<TransactionResponse>> getAllTransactions(@PathVariable Long userId) {
        return BaseResponse.ok(transactionService.getTransactions(userId));
    }

    @Operation(summary = "계좌별 거래 내역 조회", description = "특정 계좌의 전체 거래 내역을 최신순으로 조회합니다.")
    @GetMapping("/accounts/{accountId}")
    public BaseResponse<List<TransactionResponse>> getTransactionsByAccount(@PathVariable Long accountId) {
        // TODO: accountId 기반 필터링 로직 서비스에 추가 필요 (현재는 userId 기반만 구현됨)
        return BaseResponse.ok(transactionService.getTransactions(accountId)); // 임시로 accountID 전달
    }

    @Operation(summary = "거래 상세 조회", description = "특정 거래의 상세 정보와 분류 결과를 조회합니다.")
    @GetMapping("/{transactionId}")
    public BaseResponse<TransactionDetailResponse> getTransactionDetail(@PathVariable Long transactionId) {
        return BaseResponse.ok(transactionService.getTransactionDetail(transactionId));
    }
}
