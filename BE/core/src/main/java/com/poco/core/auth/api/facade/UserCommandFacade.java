package com.poco.core.auth.api.facade;

import com.poco.core.auth.api.common.OnboardingStatus;

public interface UserCommandFacade {
    void updateOnboardingStatus(Long userId, OnboardingStatus status);
}
