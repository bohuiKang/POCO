package com.poco.core.auth.application.service;


import com.poco.core.auth.api.request.CreateIdentityVerificationRequest;
import com.poco.core.auth.api.response.IdentityVerificationResponse;
import com.poco.core.auth.domain.model.IdentityVerification;
import com.poco.core.auth.domain.repository.IdentityVerificationRepository;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.auth.infrastructure.client.FinIdentityVerificationClient;
import com.poco.core.trustedbrowser.api.facade.TrustedBrowserQueryFacade;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class IdentityVerificationServiceTest {

    @InjectMocks
    private IdentityVerificationService identityVerificationService;

    @Mock
    private IdentityVerificationRepository identityVerificationRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private TrustedBrowserQueryFacade trustedBrowserQueryFacade;
    @Mock
    private FinIdentityVerificationClient finIdentityVerificationClient;

    @Test
    @DisplayName("본인 확인 요청 생성 성공")
    void createIdentityVerification_success() {
        // given
        CreateIdentityVerificationRequest request = new CreateIdentityVerificationRequest();
        setField(request, "name", "홍길동");
        setField(request, "phoneNumber", "01012345678");
        setField(request, "browserToken", "browser-token-sample");

        given(identityVerificationRepository.existsByNameAndPhoneNumberAndVerificationStatus(
                eq("홍길동"), eq("01012345678"), eq(IdentityVerification.VerificationStatus.PENDING)
        )).willReturn(false);

        given(userRepository.findByPhoneNumber("01012345678")).willReturn(java.util.Optional.empty());

        IdentityVerification savedVerification = IdentityVerification.builder()
                .name("홍길동")
                .phoneNumber("01012345678")
                .browserToken("browser-token-sample")
                .verificationStatus(IdentityVerification.VerificationStatus.PENDING)
                .build();
        given(identityVerificationRepository.save(any(IdentityVerification.class))).willReturn(savedVerification);

        // when
        IdentityVerificationResponse response = identityVerificationService.createIdentityVerification(request);

        // then
        assertThat(response.getVerificationStatus()).isEqualTo("PENDING");
    }

    @Test
    @DisplayName("진행 중인 본인 확인이 이미 존재하면 예외 발생")
    void createIdentityVerification_conflict_throwsException() {
        // given
        CreateIdentityVerificationRequest request = new CreateIdentityVerificationRequest();
        setField(request, "name", "홍길동");
        setField(request, "phoneNumber", "01012345678");

        given(identityVerificationRepository.existsByNameAndPhoneNumberAndVerificationStatus(
                eq("홍길동"), eq("01012345678"), eq(IdentityVerification.VerificationStatus.PENDING)
        )).willReturn(true);

        // when & then
        assertThatThrownBy(() -> identityVerificationService.createIdentityVerification(request))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT_VALUE));
    }

    private void setField(Object target, String fieldName, Object value) {
        try {
            var field = target.getClass().getDeclaredField(fieldName);
            field.setAccessible(true);
            field.set(target, value);
        } catch (Exception e) {
            throw new RuntimeException("Failed to set field: " + fieldName, e);
        }
    }
}
