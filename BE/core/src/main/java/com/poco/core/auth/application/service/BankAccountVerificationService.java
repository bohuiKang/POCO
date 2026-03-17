package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateBankAccountVerificationRequest;
import com.poco.core.auth.api.request.SubmitBankAccountVerificationRequest;
import com.poco.core.auth.api.response.BankAccountVerificationResponse;
import com.poco.core.auth.api.response.BankAccountVerificationSubmitResponse;
import com.poco.core.auth.domain.model.BankAccountVerification;
import com.poco.core.auth.domain.repository.BankAccountVerificationRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class BankAccountVerificationService {

    private final BankAccountVerificationRepository bankAccountVerificationRepository;

    @Transactional
    public BankAccountVerificationResponse createBankAccountVerification(CreateBankAccountVerificationRequest request) {
        // 1. 중복 확인: 이미 완료된 인증 요청이 있는지 체크
        if (bankAccountVerificationRepository.existsByIdentityVerificationIdAndVerificationStatus(
                request.getIdentityVerificationId(), BankAccountVerification.VerificationStatus.COMPLETED)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "이미 완료된 1원 송금 인증이 존재합니다.");
        }

        // 2. 1원 송금 실행 (난수 코드 생성 및 저장)
        String verificationCode = String.format("%04d", new java.util.Random().nextInt(10000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(10);

        BankAccountVerification verification = BankAccountVerification.builder()
                .identityVerificationId(request.getIdentityVerificationId())
                .bankCode(request.getBankCode())
                .accountNo(request.getAccountNo())
                .accountHolderName(request.getAccountHolderName())
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .verificationCode(verificationCode)
                .expiresAt(expiresAt)
                .build();

        BankAccountVerification saved = bankAccountVerificationRepository.save(verification);

        return BankAccountVerificationResponse.builder()
                .bankAccountVerificationId(saved.getId())
                .verificationStatus(saved.getVerificationStatus().name())
                .requestedAt(saved.getCreatedAt())
                .expiresAt(saved.getExpiresAt())
                .build();
    }

    @Transactional
    public BankAccountVerificationSubmitResponse submitVerificationCode(Long bankAccountVerificationId, SubmitBankAccountVerificationRequest request) {
        BankAccountVerification verification = bankAccountVerificationRepository.findById(bankAccountVerificationId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "1원 송금 인증 요청을 찾을 수 없습니다."));

        // 입금자명 뒷부분의 4자리 난수 코드와 입력값 비교
        boolean isValid = request.getVerificationCode() != null && request.getVerificationCode().equals(verification.getVerificationCode());
        
        if (!isValid) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증코드가 일치하지 않습니다.");
        }

        if (verification.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증 유효 시간이 만료되었습니다.");
        }

        verification.complete();
        LocalDateTime verifiedAt = LocalDateTime.now();

        return BankAccountVerificationSubmitResponse.builder()
                .bankAccountVerificationId(verification.getId())
                .verificationStatus(verification.getVerificationStatus().name())
                .verifiedAt(verifiedAt)
                .build();
    }

    @Transactional(readOnly = true)
    public BankAccountVerificationResponse getBankAccountVerification(Long bankAccountVerificationId) {
        BankAccountVerification verification = bankAccountVerificationRepository.findById(bankAccountVerificationId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "1원 송금 인증 요청을 찾을 수 없습니다."));

        return BankAccountVerificationResponse.builder()
                .bankAccountVerificationId(verification.getId())
                .verificationStatus(verification.getVerificationStatus().name())
                .requestedAt(verification.getCreatedAt())
                .expiresAt(verification.getExpiresAt())
                .build();
    }
}
