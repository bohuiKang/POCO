package com.poco.fin.accounts.controller;

import com.poco.fin.accounts.dto.AccountResponse;
import com.poco.fin.accounts.dto.AccountTransactionResponse;
import com.poco.fin.accounts.dto.CreateAccountRequest;
import com.poco.fin.accounts.service.AccountService;
import com.poco.fin.global.response.ApiResponse;
import com.poco.fin.global.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "Account", description = "은행 계좌 개설 및 거래내역 조회 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/accounts")
public class AccountController {

    private final AccountService accountService;

    @Operation(summary = "사용자별 계좌 목록 조회", description = "특정 사용자가 소유한 모든 계좌 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getAccounts(
            @RequestParam Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(accountService.listAccounts(userId)));
    }

    @Operation(summary = "계좌 상세 정보 조회", description = "계좌 ID를 통해 계좌의 잔액, 한도 등 상세 정보를 조회합니다.")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AccountResponse>> getAccount(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.ok(accountService.getAccount(id)));
    }

    @Operation(summary = "신규 계좌 개설", description = "사용자 ID와 초기 정보를 받아 새로운 은행 계좌를 생성합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<AccountResponse>> createAccount(
            @Valid @RequestBody CreateAccountRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(accountService.createAccount(request)));
    }

    @Operation(summary = "계좌 거래내역 조회", description = "특정 계좌의 입출금 거래내역을 날짜 범위와 함께 페이징하여 조회합니다.")
    @GetMapping("/{id}/transactions")
    public ResponseEntity<ApiResponse<PageResponse<AccountTransactionResponse>>> getTransactions(
            @PathVariable("id") Long accountId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                accountService.listTransactions(accountId, from, to, page, size)));
    }
}
