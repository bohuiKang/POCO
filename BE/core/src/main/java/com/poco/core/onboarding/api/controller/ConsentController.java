package com.poco.core.onboarding.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.onboarding.api.response.ConsentTypeResponse;
import com.poco.core.onboarding.api.response.UserConsentResponse;
import com.poco.core.onboarding.api.request.UpdateConsentRequest;
import com.poco.core.onboarding.application.service.ConsentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class ConsentController {

    private final ConsentService consentService;

    @GetMapping("/consent-types")
    public PaginationResponse<ConsentTypeResponse> getConsentTypes() {
        List<ConsentTypeResponse> items = consentService.getConsentTypes();
        return PaginationResponse.<ConsentTypeResponse>builder()
                .items(items)
                .page(0)
                .size(items.size())
                .totalElements(items.size())
                .totalPages(1)
                .build();
    }

    @PreAuthorize("#userId == authentication.principal")
    @GetMapping("/users/{userId}/consents")
    public PaginationResponse<UserConsentResponse> getUserConsents(
            @PathVariable Long userId,
            @LoginUser Long loginUserId) {
        
        // 본인 이외의 동의 현황 조회 차단
        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        
        List<UserConsentResponse> items = consentService.getUserConsents(userId);
        return PaginationResponse.<UserConsentResponse>builder()
                .items(items)
                .page(0)
                .size(items.size())
                .totalElements(items.size())
                .totalPages(1)
                .build();
    }

    @PreAuthorize("#userId == authentication.principal")
    @PutMapping("/users/{userId}/consents/{consentType}")
    public BaseResponse<UserConsentResponse> updateUserConsent(
            @PathVariable Long userId,
            @PathVariable String consentType,
            @Valid @RequestBody UpdateConsentRequest request,
            @LoginUser Long loginUserId) {
        
        // 본인 이외의 동의 상태 변경 차단
        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return BaseResponse.ok(consentService.updateUserConsent(userId, consentType, request.getAgreed()));
    }
}
