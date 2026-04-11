package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.CreateIdentityVerificationRequest;
import com.poco.core.auth.api.response.IdentityVerificationResponse;
import com.poco.core.auth.application.service.IdentityVerificationService;
import com.poco.core.global.response.BaseResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

import com.poco.core.auth.api.request.SubmitIdentityVerificationRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Identity Verification", description = "본인 인증 API")
@RestController
@RequestMapping("/api/v1/identity-verifications")
@RequiredArgsConstructor
public class IdentityVerificationController {

    private final IdentityVerificationService identityVerificationService;

    @Operation(summary = "✨ 본인 인증 요청")
    @PostMapping
    public ResponseEntity<BaseResponse<IdentityVerificationResponse>> createIdentityVerification(
            @Valid @RequestBody CreateIdentityVerificationRequest request) {
        
        IdentityVerificationResponse response = identityVerificationService.createIdentityVerification(request);
        
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.getIdentityVerificationId())
                .toUri();
        
        return ResponseEntity.created(location).body(BaseResponse.ok(response));
    }

    @GetMapping("/{identityVerificationId}")
    public BaseResponse<IdentityVerificationResponse> getIdentityVerification(
            @PathVariable Long identityVerificationId) {
        return BaseResponse.ok(identityVerificationService.getIdentityVerification(identityVerificationId));
    }

    @Operation(summary = "✨ 인증번호 확인")
    @PatchMapping("/{id}/verify")
    public BaseResponse<IdentityVerificationResponse> verifyIdentityVerification(
            @PathVariable Long id,
            @Valid @RequestBody SubmitIdentityVerificationRequest request) {
        return BaseResponse.ok(identityVerificationService.verifyIdentityVerification(id, request.getVerificationCode()));
    }
}
