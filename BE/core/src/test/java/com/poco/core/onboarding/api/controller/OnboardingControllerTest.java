package com.poco.core.onboarding.api.controller;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.onboarding.api.response.OnboardingStatusResponse;
import com.poco.core.onboarding.application.service.OnboardingService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class OnboardingControllerTest {

    @Mock
    private OnboardingService onboardingService;

    @InjectMocks
    private OnboardingController onboardingController;

    @Test
    @DisplayName("본인의 온보딩 상태 조회에 성공한다.")
    void getOnboardingStatus_Success() {
        // given
        Long userId = 1L;
        OnboardingStatusResponse response = OnboardingStatusResponse.builder()
                .userId(userId)
                .build();
        given(onboardingService.getOnboardingStatus(userId)).willReturn(response);

        // when
        var result = onboardingController.getOnboardingStatus(userId, userId);

        // then
        assertThat(result.getData().getUserId()).isEqualTo(userId);
        verify(onboardingService).getOnboardingStatus(userId);
    }

    @Test
    @DisplayName("타인의 온보딩 상태 조회 시 403 예외가 발생한다.")
    void getOnboardingStatus_Forbidden() {
        // given
        Long targetUserId = 2L;
        Long loginUserId = 1L;

        // when & then
        assertThatThrownBy(() -> onboardingController.getOnboardingStatus(targetUserId, loginUserId))
                .isInstanceOf(CustomException.class)
                .hasMessageContaining(ErrorCode.FORBIDDEN.getMessage());

        verify(onboardingService, never()).getOnboardingStatus(targetUserId);
    }
}
