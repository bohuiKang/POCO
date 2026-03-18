package com.poco.core.auth.api.facade;

import com.poco.core.auth.domain.model.User;

public interface UserCommandFacade {
    void updateOnboardingStatus(Long userId, User.OnboardingStatus status);
}
