package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.CreateIdentityVerificationRequest;
import com.poco.core.auth.api.response.IdentityVerificationResponse;
import com.poco.core.auth.application.service.IdentityVerificationService;
import com.poco.core.global.response.BaseResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.poco.core.auth.api.request.SubmitIdentityVerificationRequest;

@RestController
@RequestMapping("/api/v1/identity-verifications")
@RequiredArgsConstructor
public class IdentityVerificationController {

    private final IdentityVerificationService identityVerificationService;

    @PostMapping
    public BaseResponse<IdentityVerificationResponse> createIdentityVerification(
            @Valid @RequestBody CreateIdentityVerificationRequest request) {
        
        IdentityVerificationResponse response = identityVerificationService.createIdentityVerification(request);
        return BaseResponse.ok(response);
    }

    @PatchMapping("/{id}/verify")
    public BaseResponse<Void> verifyIdentityVerification(
            @PathVariable Long id,
            @Valid @RequestBody SubmitIdentityVerificationRequest request) {
        identityVerificationService.verifyIdentityVerification(id, request.getVerificationCode());
        return BaseResponse.ok();
    }
}
