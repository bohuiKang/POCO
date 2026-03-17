package com.poco.core.onboarding.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.domain.model.User;
import com.poco.core.onboarding.api.response.OnboardingStatusResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OnboardingService {

    private final AuthQueryFacade authQueryFacade;

    public OnboardingStatusResponse getOnboardingStatus(Long userId) {
        User user = authQueryFacade.getUserById(userId);
        
        boolean certificateIssued = user.getOnboardingStatus() != User.OnboardingStatus.PENDING;
        boolean mydataConnected = user.getOnboardingStatus() == User.OnboardingStatus.MYDATA_CONNECTED 
                || user.getOnboardingStatus() == User.OnboardingStatus.COMPLETED;
        boolean initialBudgetConfigured = user.getOnboardingStatus() == User.OnboardingStatus.COMPLETED;

        return OnboardingStatusResponse.of(user, certificateIssued, mydataConnected, initialBudgetConfigured);
    }
}
