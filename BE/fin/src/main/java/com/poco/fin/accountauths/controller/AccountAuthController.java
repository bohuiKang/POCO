package com.poco.fin.accountauths.controller;

import com.poco.fin.accountauths.dto.AccountAuthResponse;
import com.poco.fin.accountauths.dto.CreateAccountAuthRequest;
import com.poco.fin.accountauths.dto.VerifyAccountAuthRequest;
import com.poco.fin.accountauths.service.AccountAuthService;
import com.poco.fin.global.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "AccountAuth", description = "1원 송금을 통한 계좌 소유권 인증 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/account-auths")
public class AccountAuthController {

    private final AccountAuthService accountAuthService;

    @Operation(summary = "1원 인증 요청", description = "인증 대상 계좌로 1원을 송금하고, 적요란에 4자리 인증코드를 전송합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<AccountAuthResponse>> requestAuth(
            @Valid @RequestBody CreateAccountAuthRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(accountAuthService.requestAuth(request)));
    }

    @Operation(summary = "1원 인증 검증", description = "사용자가 입력한 4자리 인증코드를 확인하여 계좌 인증을 완료합니다.")
    @PostMapping("/verifications")
    public ResponseEntity<ApiResponse<AccountAuthResponse>> verifyAuth(
            @Valid @RequestBody VerifyAccountAuthRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(accountAuthService.verifyAuth(request)));
    }
}
