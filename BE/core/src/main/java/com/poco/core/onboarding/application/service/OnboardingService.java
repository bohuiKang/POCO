package com.poco.core.onboarding.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.response.UserSummaryResponse;
import com.poco.core.auth.api.common.OnboardingStatus;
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
        UserSummaryResponse user = authQueryFacade.getUserById(userId);
        
        boolean certificateIssued = user.getOnboardingStatus() != OnboardingStatus.PENDING;
        boolean myDataConnected = user.getOnboardingStatus() == OnboardingStatus.MY_DATA_CONNECTED 
                || user.getOnboardingStatus() == OnboardingStatus.COMPLETED;
        boolean budgetInitialized = user.getOnboardingStatus() == OnboardingStatus.COMPLETED;

        return OnboardingStatusResponse.of(user, certificateIssued, myDataConnected, budgetInitialized);
    }
}
