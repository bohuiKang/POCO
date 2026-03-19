package com.poco.core.account.api.controller;

import com.poco.core.account.api.response.AccountResponse;
import com.poco.core.account.application.service.AccountService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.transaction.api.response.TransactionResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Account", description = "금융 계좌 조회 API")
@RestController
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "내 계좌 목록 조회", description = "마이데이터로 연동된 본인의 전체 계좌 목록을 조회합니다.")
    @GetMapping("/users/{userId}/accounts")
    public BaseResponse<PaginationResponse<AccountResponse>> getAccounts(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            Pageable pageable) {
        // TODO: userId vs loginUserId 교차 검증 로직 추가 필요
        return BaseResponse.ok(accountService.getAccounts(userId, pageable));
    }

    @Operation(summary = "계좌 상세 조회", description = "특정 계좌의 상세 정보를 조회합니다.")
    @GetMapping("/{accountId}")
    public BaseResponse<AccountResponse> getAccount(@PathVariable Long accountId) {
        return BaseResponse.ok(accountService.getAccount(accountId));
    }

    @Operation(summary = "계좌 거래내역 조회", description = "특정 계좌의 거래 내역을 조회합니다.")
    @GetMapping("/{accountId}/transactions")
    public BaseResponse<PaginationResponse<TransactionResponse>> getTransactions(
            @PathVariable Long accountId,
            Pageable pageable) {
        return BaseResponse.ok(accountService.getTransactions(accountId, pageable));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 주거래 계좌 설정", description = "선택한 계좌를 사용자의 주거래 계좌로 설정합니다.")
    @PatchMapping("/users/{userId}/accounts/{accountId}/main")
    public BaseResponse<AccountResponse> setMainAccount(
            @PathVariable Long userId,
            @PathVariable Long accountId,
            @LoginUser Long loginUserId) {
        // TODO: userId vs loginUserId 교차 검증 로직 추가 필요
        return BaseResponse.ok(accountService.updateMainAccount(userId, accountId));
    }
}
