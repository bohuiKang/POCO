package com.poco.core.onboarding.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.response.UserSummaryResponse;
import com.poco.core.auth.api.common.OnboardingStatus;
import com.poco.core.onboarding.api.response.OnboardingStatusResponse;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class OnboardingServiceTest {

    @Mock
    private AuthQueryFacade authQueryFacade;

    @InjectMocks
    private OnboardingService onboardingService;

    @Test
    @DisplayName("온보딩 상태가 PENDING인 사용자의 정보를 조회한다.")
    void getOnboardingStatus_Pending() {
        // given
        Long userId = 1L;
        UserSummaryResponse user = UserSummaryResponse.builder()
                .userId(userId)
                .onboardingStatus(OnboardingStatus.PENDING)
                .build();
        given(authQueryFacade.getUserById(userId)).willReturn(user);

        // when
        OnboardingStatusResponse result = onboardingService.getOnboardingStatus(userId);

        // then
        assertThat(result.getOnboardingStatus()).isEqualTo(OnboardingStatus.PENDING);
        assertThat(result.isCertificateIssued()).isFalse();
        assertThat(result.isMydataConnected()).isFalse();
        assertThat(result.isInitialBudgetConfigured()).isFalse();
    }

    @Test
    @DisplayName("인증서가 발급된 사용자의 온보딩 상태를 조회한다.")
    void getOnboardingStatus_CertificateIssued() {
        // given
        Long userId = 1L;
        UserSummaryResponse user = UserSummaryResponse.builder()
                .userId(userId)
                .onboardingStatus(OnboardingStatus.CERTIFICATE_ISSUED)
                .build();
        given(authQueryFacade.getUserById(userId)).willReturn(user);

        // when
        OnboardingStatusResponse result = onboardingService.getOnboardingStatus(userId);

        // then
        assertThat(result.getOnboardingStatus()).isEqualTo(OnboardingStatus.CERTIFICATE_ISSUED);
        assertThat(result.isCertificateIssued()).isTrue();
        assertThat(result.isMydataConnected()).isFalse();
    }
}
