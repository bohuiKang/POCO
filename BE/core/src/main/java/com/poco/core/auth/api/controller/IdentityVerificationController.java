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

@RestController
@RequestMapping("/api/v1/identity-verifications")
@RequiredArgsConstructor
public class IdentityVerificationController {

    private final IdentityVerificationService identityVerificationService;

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

    @PatchMapping("/{id}/verify")
    public BaseResponse<Void> verifyIdentityVerification(
            @PathVariable Long id,
            @Valid @RequestBody SubmitIdentityVerificationRequest request) {
        identityVerificationService.verifyIdentityVerification(id, request.getVerificationCode());
        return BaseResponse.ok();
    }
}
