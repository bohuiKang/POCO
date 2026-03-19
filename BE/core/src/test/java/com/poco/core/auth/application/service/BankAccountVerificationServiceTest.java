package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateBankAccountVerificationRequest;
import com.poco.core.auth.api.request.SubmitBankAccountVerificationRequest;
import com.poco.core.auth.api.response.BankAccountVerificationResponse;
import com.poco.core.auth.api.response.BankAccountVerificationSubmitResponse;
import com.poco.core.auth.domain.model.BankAccountVerification;
import com.poco.core.auth.domain.repository.BankAccountVerificationRepository;
import com.poco.core.auth.infrastructure.client.FinAccountAuthClient;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class BankAccountVerificationServiceTest {

    @InjectMocks
    private BankAccountVerificationService bankAccountVerificationService;

    @Mock
    private BankAccountVerificationRepository bankAccountVerificationRepository;

    @Mock
    private FinAccountAuthClient finAccountAuthClient;

    @Test
    @DisplayName("1원 송금 인증 요청 생성 성공")
    void createBankAccountVerification_success() {
        // given
        CreateBankAccountVerificationRequest request = new CreateBankAccountVerificationRequest();
        setField(request, "identityVerificationId", 101L);
        setField(request, "bankCode", "088");
        setField(request, "accountNo", "12345678901234");
        setField(request, "accountHolderName", "홍길동");

        given(bankAccountVerificationRepository.existsByIdentityVerificationIdAndVerificationStatus(
                eq(101L), eq(BankAccountVerification.VerificationStatus.COMPLETED)
        )).willReturn(false);

        Map<String, Object> finResponse = Map.of(
                "accountAuthId", 501L,
                "authCode", "8241",
                "expiresAt", "2026-03-17T12:00:00"
        );
        given(finAccountAuthClient.requestAccountAuth(eq(1L), eq("12345678901234"), eq("POCO_AUTH")))
                .willReturn(finResponse);

        BankAccountVerification saved = BankAccountVerification.builder()
                .identityVerificationId(101L)
                .bankCode("088")
                .accountNo("12345678901234")
                .accountHolderName("홍길동")
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .expiresAt(LocalDateTime.of(2026, 3, 17, 12, 0))
                .build();
        given(bankAccountVerificationRepository.save(any(BankAccountVerification.class))).willReturn(saved);

        // when
        BankAccountVerificationResponse response = bankAccountVerificationService.createBankAccountVerification(1L, request);

        // then
        assertThat(response.getVerificationStatus()).isEqualTo("PENDING");
        verify(finAccountAuthClient).requestAccountAuth(any(), any(), any());
    }

    @Test
    @DisplayName("이미 완료된 인증이 존재하면 예외 발생")
    void createBankAccountVerification_alreadyCompleted_throwsException() {
        // given
        CreateBankAccountVerificationRequest request = new CreateBankAccountVerificationRequest();
        setField(request, "identityVerificationId", 101L);

        given(bankAccountVerificationRepository.existsByIdentityVerificationIdAndVerificationStatus(
                eq(101L), eq(BankAccountVerification.VerificationStatus.COMPLETED)
        )).willReturn(true);

        // when & then
        assertThatThrownBy(() -> bankAccountVerificationService.createBankAccountVerification(1L, request))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT_VALUE));
    }

    @Test
    @DisplayName("인증값 제출 및 검증 성공")
    void submitVerificationCode_success() {
        // given
        BankAccountVerification verification = BankAccountVerification.builder()
                .identityVerificationId(101L)
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .finAccountAuthId(501L)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .build();
        given(bankAccountVerificationRepository.findById(201L)).willReturn(Optional.of(verification));

        SubmitBankAccountVerificationRequest request = new SubmitBankAccountVerificationRequest();
        setField(request, "verificationCode", "8241");

        // when
        BankAccountVerificationSubmitResponse response =
                bankAccountVerificationService.submitVerificationCode(201L, request);

        // then
        assertThat(response.getVerificationStatus()).isEqualTo("COMPLETED");
        verify(finAccountAuthClient).verifyAccountAuth(eq(501L), eq("POCO_AUTH"), eq("8241"));
    }

    @Test
    @DisplayName("만료된 인증 요청 제출 시 예외 발생")
    void submitVerificationCode_expired_throwsException() {
        // given
        BankAccountVerification verification = BankAccountVerification.builder()
                .identityVerificationId(101L)
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .finAccountAuthId(501L)
                .expiresAt(LocalDateTime.now().minusMinutes(1))
                .build();
        given(bankAccountVerificationRepository.findById(201L)).willReturn(Optional.of(verification));

        SubmitBankAccountVerificationRequest request = new SubmitBankAccountVerificationRequest();
        setField(request, "verificationCode", "8241");

        // when & then
        assertThatThrownBy(() -> bankAccountVerificationService.submitVerificationCode(201L, request))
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
