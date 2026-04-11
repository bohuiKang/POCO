package com.poco.core.certificate.api.controller;

import com.poco.core.certificate.api.request.VerifyPinRequest;
import com.poco.core.certificate.api.response.CertificateResponse;
import com.poco.core.certificate.application.service.CertificateService;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Certificate Verification", description = "PIN 검증 API")
@RestController
@RequestMapping("/api/v1/users/{userId}/certificates/verifications")
@RequiredArgsConstructor
public class CertificateVerificationController {

    private final CertificateService certificateService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 인증서 PIN 검증 및 토큰 자동 갱신")
    @PostMapping
    public ResponseEntity<BaseResponse<CertificateResponse>> verifyPin(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @Valid @RequestBody VerifyPinRequest request) {
            
        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        
        CertificateResponse response = certificateService.verifyPin(userId, request);
        return ResponseEntity.ok(BaseResponse.ok(response));
    }
}
