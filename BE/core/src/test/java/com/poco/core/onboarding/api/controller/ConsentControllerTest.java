package com.poco.core.onboarding.api.controller;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.onboarding.api.request.UpdateConsentRequest;
import com.poco.core.onboarding.api.response.ConsentTypeResponse;
import com.poco.core.onboarding.api.response.UserConsentResponse;
import com.poco.core.onboarding.application.service.ConsentService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class ConsentControllerTest {

    @Mock
    private ConsentService consentService;

    @InjectMocks
    private ConsentController consentController;

    @Test
    @DisplayName("동의 항목 목록을 조회한다.")
    void getConsentTypes() {
        // given
        given(consentService.getConsentTypes()).willReturn(List.of(
                new ConsentTypeResponse("MY_DATA_REQUIRED", "마이데이터 필수 동의", true)
        ));

        // when
        var result = consentController.getConsentTypes();

        // then
        assertThat(result.getItems()).hasSize(1);
    }

    @Test
    @DisplayName("본인의 동의 현황 조회에 성공한다.")
    void getUserConsents_Success() {
        // given
        Long userId = 1L;
        given(consentService.getUserConsents(userId)).willReturn(List.of());

        // when
        var result = consentController.getUserConsents(userId, userId);

        // then
        assertThat(result.getItems()).isEmpty();
        verify(consentService).getUserConsents(userId);
    }

    @Test
    @DisplayName("타인의 동의 현황 조회 시 403 예외가 발생한다.")
    void getUserConsents_Forbidden() {
        // given
        Long targetUserId = 2L;
        Long loginUserId = 1L;

        // when & then
        assertThatThrownBy(() -> consentController.getUserConsents(targetUserId, loginUserId))
                .isInstanceOf(CustomException.class)
                .hasMessageContaining(ErrorCode.FORBIDDEN.getMessage());

        verify(consentService, never()).getUserConsents(targetUserId);
    }

    @Test
    @DisplayName("본인의 동의 상태 변경에 성공한다.")
    void updateUserConsent_Success() {
        // given
        Long userId = 1L;
        String consentType = "MY_DATA_REQUIRED";
        UpdateConsentRequest request = new UpdateConsentRequest(true);
        UserConsentResponse response = UserConsentResponse.builder()
                .consentType(consentType)
                .agreed(true)
                .build();
        given(consentService.updateUserConsent(userId, consentType, request.getAgreed())).willReturn(response);

        // when
        var result = consentController.updateUserConsent(userId, consentType, request, userId);

        // then
        assertThat(result.getData().isAgreed()).isTrue();
    }

    @Test
    @DisplayName("타인의 동의 상태 변경 시 403 예외가 발생한다.")
    void updateUserConsent_Forbidden() {
        // given
        Long targetUserId = 2L;
        Long loginUserId = 1L;
        UpdateConsentRequest request = new UpdateConsentRequest(true);

        // when & then
        assertThatThrownBy(() -> consentController.updateUserConsent(targetUserId, "MYDATA_REQUIRED", request, loginUserId))
                .isInstanceOf(CustomException.class)
                .hasMessageContaining(ErrorCode.FORBIDDEN.getMessage());

        verify(consentService, never()).updateUserConsent(targetUserId, "MYDATA_REQUIRED", request.getAgreed());
    }
}
