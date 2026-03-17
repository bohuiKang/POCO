package com.poco.core.certificate.api.controller;

import com.poco.core.certificate.api.request.IssueCertificateRequest;
import com.poco.core.certificate.api.response.CertificateResponse;
import com.poco.core.certificate.application.service.CertificateService;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users/{userId}/certificates")
@RequiredArgsConstructor
public class CertificateController {

    private final CertificateService certificateService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BaseResponse<CertificateResponse> issueCertificate(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @Valid @RequestBody IssueCertificateRequest request) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return BaseResponse.ok(certificateService.issueCertificate(userId, request));
    }

    @GetMapping
    public BaseResponse<List<CertificateResponse>> getCertificates(
            @PathVariable Long userId,
            @LoginUser Long loginUserId) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return BaseResponse.ok(certificateService.getCertificates(userId));
    }
}
