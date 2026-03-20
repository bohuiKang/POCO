package com.poco.core.onboarding.application.service;

import com.poco.core.onboarding.api.response.ConsentTypeResponse;
import com.poco.core.onboarding.api.response.UserConsentResponse;
import com.poco.core.onboarding.domain.model.UserConsent;
import com.poco.core.onboarding.domain.repository.UserConsentRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class ConsentServiceTest {

    @Mock
    private UserConsentRepository userConsentRepository;

    @InjectMocks
    private ConsentService consentService;

    @Test
    @DisplayName("약관 종류 목록을 조회한다.")
    void getConsentTypes() {
        // when
        List<ConsentTypeResponse> result = consentService.getConsentTypes();

        // then
        assertThat(result).hasSize(3);
        assertThat(result.get(0).getConsentType()).isEqualTo("MY_DATA_REQUIRED");
    }

    @Test
    @DisplayName("사용자의 동의 현황을 조회한다.")
    void getUserConsents() {
        // given
        Long userId = 1L;
        UserConsent consent = UserConsent.builder()
                .userId(userId)
                .consentType("MY_DATA_REQUIRED")
                .agreed(true)
                .build();
        given(userConsentRepository.findAllByUserId(userId)).willReturn(List.of(consent));

        // when
        List<UserConsentResponse> result = consentService.getUserConsents(userId);

        // then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).isAgreed()).isTrue();
    }

    @Test
    @DisplayName("새로운 약관 동의 상태를 저장한다.")
    void updateUserConsent_New() {
        // given
        Long userId = 1L;
        String consentType = "MY_DATA_REQUIRED";
        boolean agreed = true;

        given(userConsentRepository.findByUserIdAndConsentType(userId, consentType)).willReturn(Optional.empty());
        given(userConsentRepository.save(any(UserConsent.class))).willAnswer(invocation -> invocation.getArgument(0));

        // when
        UserConsentResponse result = consentService.updateUserConsent(userId, consentType, agreed);

        // then
        assertThat(result.isAgreed()).isTrue();
        verify(userConsentRepository).save(any(UserConsent.class));
    }

    @Test
    @DisplayName("기존 약관 동의 상태를 업데이트한다.")
    void updateUserConsent_Update() {
        // given
        Long userId = 1L;
        String consentType = "MY_DATA_REQUIRED";
        UserConsent existingConsent = UserConsent.builder()
                .userId(userId)
                .consentType(consentType)
                .agreed(false)
                .build();

        given(userConsentRepository.findByUserIdAndConsentType(userId, consentType)).willReturn(Optional.of(existingConsent));
        given(userConsentRepository.save(any(UserConsent.class))).willReturn(existingConsent);

        // when
        UserConsentResponse result = consentService.updateUserConsent(userId, consentType, true);

        // then
        assertThat(result.isAgreed()).isTrue();
        assertThat(existingConsent.isAgreed()).isTrue();
    }
}
