package com.poco.core.onboarding.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.onboarding.api.response.OnboardingStatusResponse;
import com.poco.core.onboarding.application.service.OnboardingService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class OnboardingController {

    private final OnboardingService onboardingService;

    @PreAuthorize("#userId == authentication.principal")
    @GetMapping("/{userId}/onboarding-status")
    public BaseResponse<OnboardingStatusResponse> getOnboardingStatus(
            @PathVariable Long userId,
            @LoginUser Long loginUserId) {
        
        // 본인 이외의 온보딩 상태 조회 차단
        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }

        return BaseResponse.ok(onboardingService.getOnboardingStatus(userId));
    }
}
