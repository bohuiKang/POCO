package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateBankAccountVerificationRequest;
import com.poco.core.auth.api.request.SubmitBankAccountVerificationRequest;
import com.poco.core.auth.api.response.BankAccountVerificationResponse;
import com.poco.core.auth.api.response.BankAccountVerificationSubmitResponse;
import com.poco.core.auth.domain.model.BankAccountVerification;
import com.poco.core.auth.domain.repository.BankAccountVerificationRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class BankAccountVerificationServiceTest {

    @InjectMocks
    private BankAccountVerificationService bankAccountVerificationService;

    @Mock
    private BankAccountVerificationRepository bankAccountVerificationRepository;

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

        BankAccountVerification saved = BankAccountVerification.builder()
                .identityVerificationId(101L)
                .bankCode("088")
                .accountNo("12345678901234")
                .accountHolderName("홍길동")
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .build();
        given(bankAccountVerificationRepository.save(any(BankAccountVerification.class))).willReturn(saved);

        // when
        BankAccountVerificationResponse response = bankAccountVerificationService.createBankAccountVerification(request);

        // then
        assertThat(response.getVerificationStatus()).isEqualTo("PENDING");
    }

    @Test
    @DisplayName("이미 완료된 인증이 존재하면 예외 발생")
    void createBankAccountVerification_alreadyCompleted_throwsException() {
        // given
        CreateBankAccountVerificationRequest request = new CreateBankAccountVerificationRequest();
        setField(request, "identityVerificationId", 101L);
        setField(request, "bankCode", "088");
        setField(request, "accountNo", "12345678901234");
        setField(request, "accountHolderName", "홍길동");

        given(bankAccountVerificationRepository.existsByIdentityVerificationIdAndVerificationStatus(
                eq(101L), eq(BankAccountVerification.VerificationStatus.COMPLETED)
        )).willReturn(true);

        // when & then
        assertThatThrownBy(() -> bankAccountVerificationService.createBankAccountVerification(request))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.INVALID_INPUT_VALUE));
    }

    @Test
    @DisplayName("인증값 제출 성공")
    void submitVerificationCode_success() {
        // given
        BankAccountVerification verification = BankAccountVerification.builder()
                .identityVerificationId(101L)
                .bankCode("088")
                .accountNo("12345678901234")
                .accountHolderName("홍길동")
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .verificationCode("8241")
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
    }

    @Test
    @DisplayName("인증값 불일치 시 예외 발생")
    void submitVerificationCode_invalidCode_throwsException() {
        // given
        BankAccountVerification verification = BankAccountVerification.builder()
                .identityVerificationId(101L)
                .bankCode("088")
                .accountNo("12345678901234")
                .accountHolderName("홍길동")
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .verificationCode("8241")
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .build();
        given(bankAccountVerificationRepository.findById(201L)).willReturn(Optional.of(verification));

        SubmitBankAccountVerificationRequest request = new SubmitBankAccountVerificationRequest();
        setField(request, "verificationCode", "wrong");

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
