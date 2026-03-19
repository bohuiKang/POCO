package com.poco.core.certificate.api.controller;

import com.poco.core.certificate.api.request.IssueCertificateRequest;
import com.poco.core.certificate.api.request.VerifyPinRequest;
import com.poco.core.certificate.api.response.CertificateResponse;
import com.poco.core.certificate.application.service.CertificateService;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users/{userId}/certificates")
@RequiredArgsConstructor
public class CertificateController {

    private final CertificateService certificateService;

    @PostMapping
    public ResponseEntity<BaseResponse<CertificateResponse>> issueCertificate(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @Valid @RequestBody IssueCertificateRequest request) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        
        CertificateResponse response = certificateService.issueCertificate(userId, request);
        
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.getCertificateId())
                .toUri();
        
        return ResponseEntity.status(HttpStatus.CREATED).location(location).body(BaseResponse.ok(response));
    }

    @GetMapping
    public PaginationResponse<CertificateResponse> getCertificates(
            @PathVariable Long userId,
            @LoginUser Long loginUserId) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        
        List<CertificateResponse> items = certificateService.getCertificates(userId);
        return PaginationResponse.<CertificateResponse>builder()
                .items(items)
                .page(0)
                .size(items.size())
                .totalElements(items.size())
                .totalPages(1)
                .build();
    }

    @PostMapping("/verifications")
    public ResponseEntity<BaseResponse<CertificateResponse>> verifyPin(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @Valid @RequestBody VerifyPinRequest request) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        
        CertificateResponse response = certificateService.verifyPin(userId, request.getPin());
        return ResponseEntity.ok(BaseResponse.ok(response));
    }
}
