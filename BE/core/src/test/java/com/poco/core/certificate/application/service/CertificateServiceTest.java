package com.poco.core.certificate.application.service;

import com.poco.core.certificate.api.request.IssueCertificateRequest;
import com.poco.core.certificate.api.response.CertificateResponse;
import com.poco.core.certificate.domain.model.Certificate;
import com.poco.core.certificate.domain.repository.CertificateRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class CertificateServiceTest {

    @InjectMocks
    private CertificateService certificateService;

    @Mock
    private com.poco.core.auth.domain.repository.BankAccountVerificationRepository bankAccountVerificationRepository;
    @Mock
    private com.poco.core.auth.domain.repository.UserRepository userRepository;
    @Mock
    private com.poco.core.global.security.JwtTokenProvider jwtTokenProvider;
    @Mock
    private CertificateRepository certificateRepository;

    @Mock
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Test
    @DisplayName("인증서 발급 성공")
    void issueCertificate_success() {
        // given
        IssueCertificateRequest request = new IssueCertificateRequest();
        setField(request, "pin", "123456");
        setField(request, "pinConfirm", "123456");
        setField(request, "bankAccountVerificationId", 1L);

        given(bankAccountVerificationRepository.existsByIdAndVerificationStatus(
                eq(1L), eq(com.poco.core.auth.domain.model.BankAccountVerification.VerificationStatus.COMPLETED)
        )).willReturn(true);

        given(certificateRepository.existsByUserIdAndCertificateStatus(
                eq(1L), eq(Certificate.CertificateStatus.ISSUED)
        )).willReturn(false);

        given(passwordEncoder.encode("123456")).willReturn("hashed_123456");

        Certificate saved = Certificate.builder()
                .userId(1L)
                .pinHash("hashed_123456")
                .certificateStatus(Certificate.CertificateStatus.ISSUED)
                .build();
        given(certificateRepository.save(any(Certificate.class))).willReturn(saved);
        given(userRepository.findById(1L)).willReturn(java.util.Optional.empty()); // OnboardingStatus update is just a findAndProcess
        given(jwtTokenProvider.createLevel2AccessToken(1L)).willReturn("real-access-token");
        given(jwtTokenProvider.createRefreshToken(1L)).willReturn("real-refresh-token");

        // when
        CertificateResponse response = certificateService.issueCertificate(1L, request);

        // then
        assertThat(response.getCertificateStatus()).isEqualTo("ISSUED");
    }

    @Test
    @DisplayName("PIN과 PIN 재확인 불일치 시 예외 발생")
    void issueCertificate_pinMismatch_throwsException() {
        // given
        IssueCertificateRequest request = new IssueCertificateRequest();
        setField(request, "pin", "123456");
        setField(request, "pinConfirm", "654321");

        // when & then
        assertThatThrownBy(() -> certificateService.issueCertificate(1L, request))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT_VALUE));
    }

    @Test
    @DisplayName("유효한 인증서가 이미 존재하면 예외 발생")
    void issueCertificate_alreadyExists_throwsException() {
        // given
        IssueCertificateRequest request = new IssueCertificateRequest();
        setField(request, "pin", "123456");
        setField(request, "pinConfirm", "123456");
        setField(request, "bankAccountVerificationId", 1L);

        given(bankAccountVerificationRepository.existsByIdAndVerificationStatus(
                eq(1L), eq(com.poco.core.auth.domain.model.BankAccountVerification.VerificationStatus.COMPLETED)
        )).willReturn(true);

        given(certificateRepository.existsByUserIdAndCertificateStatus(
                eq(1L), eq(Certificate.CertificateStatus.ISSUED)
        )).willReturn(true);

        // when & then
        assertThatThrownBy(() -> certificateService.issueCertificate(1L, request))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT_VALUE));
    }

    @Test
    @DisplayName("인증서 목록 조회 성공")
    void getCertificates_success() {
        // given
        Certificate cert = Certificate.builder()
                .userId(1L)
                .pinHash("hashed_123456")
                .certificateStatus(Certificate.CertificateStatus.ISSUED)
                .build();
        given(certificateRepository.findAllByUserId(1L)).willReturn(List.of(cert));

        // when
        List<CertificateResponse> responses = certificateService.getCertificates(1L);

        // then
        assertThat(responses).hasSize(1);
        assertThat(responses.get(0).getCertificateStatus()).isEqualTo("ISSUED");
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
