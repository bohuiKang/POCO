package com.poco.core.auth.api.facade;

import com.poco.core.auth.application.service.UserService;
import com.poco.core.auth.api.common.OnboardingStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserCommandFacadeImpl implements UserCommandFacade {

    private final UserService userService;

    @Override
    public void updateOnboardingStatus(Long userId, OnboardingStatus status) {
        userService.updateOnboardingStatus(userId, status);
    }
}
