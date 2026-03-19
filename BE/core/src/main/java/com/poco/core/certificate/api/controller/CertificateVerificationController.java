package com.poco.core.certificate.api.controller;

import com.poco.core.certificate.api.request.VerifyPinRequest;
import com.poco.core.certificate.api.response.CertificateResponse;
import com.poco.core.certificate.application.service.CertificateService;
import com.poco.core.global.response.BaseResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users/{userId}/certificates/verifications")
@RequiredArgsConstructor
public class CertificateVerificationController {

    private final CertificateService certificateService;

    @PostMapping
    public BaseResponse<CertificateResponse> verifyPin(
            @PathVariable Long userId,
            @Valid @RequestBody VerifyPinRequest request) {
        
        CertificateResponse response = certificateService.verifyPin(userId, request.getPin());
        return BaseResponse.ok(response);
    }
}
