package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.CreateBankAccountVerificationRequest;
import com.poco.core.auth.api.request.SubmitBankAccountVerificationRequest;
import com.poco.core.auth.api.response.BankAccountVerificationResponse;
import com.poco.core.auth.api.response.BankAccountVerificationSubmitResponse;
import com.poco.core.auth.application.service.BankAccountVerificationService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Bank Account Verification", description = "1원 송금 계좌 인증 API")
@RestController
@RequestMapping("/api/v1/bank-account-verifications")
@RequiredArgsConstructor
public class BankAccountVerificationController {

    private final BankAccountVerificationService bankAccountVerificationService;

    @Operation(summary = "✨ 1원 송금 요청")
    @PostMapping
    public ResponseEntity<BankAccountVerificationResponse> createBankAccountVerification(
            @LoginUser Long userId,
            @RequestBody @Valid CreateBankAccountVerificationRequest request) {
        BankAccountVerificationResponse response = bankAccountVerificationService.createBankAccountVerification(userId,
                request);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "✨ 송금 코드 확인")
    @PatchMapping("/{bankAccountVerificationId}/verify")
    public BaseResponse<BankAccountVerificationSubmitResponse> submitVerificationCode(
            @PathVariable Long bankAccountVerificationId,
            @Valid @RequestBody SubmitBankAccountVerificationRequest request) {
        return BaseResponse
                .ok(bankAccountVerificationService.submitVerificationCode(bankAccountVerificationId, request));
    }

    @GetMapping("/{bankAccountVerificationId}")
    public BaseResponse<BankAccountVerificationResponse> getBankAccountVerification(
            @PathVariable Long bankAccountVerificationId) {
        return BaseResponse.ok(bankAccountVerificationService.getBankAccountVerification(bankAccountVerificationId));
    }
}
