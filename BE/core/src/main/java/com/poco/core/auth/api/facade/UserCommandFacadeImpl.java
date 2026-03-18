package com.poco.core.auth.api.facade;

import com.poco.core.auth.application.service.UserService;
import com.poco.core.auth.domain.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserCommandFacadeImpl implements UserCommandFacade {

    private final UserService userService;

    @Override
    public void updateOnboardingStatus(Long userId, User.OnboardingStatus status) {
        userService.updateOnboardingStatus(userId, status);
    }
}
