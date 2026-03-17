package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.CreateBankAccountVerificationRequest;
import com.poco.core.auth.api.request.SubmitBankAccountVerificationRequest;
import com.poco.core.auth.api.response.BankAccountVerificationResponse;
import com.poco.core.auth.api.response.BankAccountVerificationSubmitResponse;
import com.poco.core.auth.application.service.BankAccountVerificationService;
import com.poco.core.global.response.BaseResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/bank-account-verifications")
@RequiredArgsConstructor
public class BankAccountVerificationController {

    private final BankAccountVerificationService bankAccountVerificationService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BaseResponse<BankAccountVerificationResponse> createBankAccountVerification(
            @Valid @RequestBody CreateBankAccountVerificationRequest request) {
        return BaseResponse.ok(bankAccountVerificationService.createBankAccountVerification(request));
    }

    @PatchMapping("/{bankAccountVerificationId}")
    public BaseResponse<BankAccountVerificationSubmitResponse> submitVerificationCode(
            @PathVariable Long bankAccountVerificationId,
            @Valid @RequestBody SubmitBankAccountVerificationRequest request) {
        return BaseResponse.ok(bankAccountVerificationService.submitVerificationCode(bankAccountVerificationId, request));
    }

    @GetMapping("/{bankAccountVerificationId}")
    public BaseResponse<BankAccountVerificationResponse> getBankAccountVerification(
            @PathVariable Long bankAccountVerificationId) {
        return BaseResponse.ok(bankAccountVerificationService.getBankAccountVerification(bankAccountVerificationId));
    }
}
