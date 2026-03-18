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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BankAccountVerificationService {

    private final BankAccountVerificationRepository bankAccountVerificationRepository;
    private final FinAccountAuthClient finAccountAuthClient;

    @Transactional
    public BankAccountVerificationResponse createBankAccountVerification(CreateBankAccountVerificationRequest request) {
        // 1. 중복 확인: 이미 완료된 인증 요청이 있는지 체크
        if (bankAccountVerificationRepository.existsByIdentityVerificationIdAndVerificationStatus(
                request.getIdentityVerificationId(), BankAccountVerification.VerificationStatus.COMPLETED)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "이미 완료된 1원 송금 인증이 존재합니다.");
        }

        // 2. 1원 송금 실행 (금융망 API 호출)
        // finUserId는 일단 identityVerificationId를 임시로 사용하거나, 
        // 실제 bank_user_id가 필요한데 신규 가입 시점에는 없을 수 있으므로 
        // 금융망에서 이 정보를 어떻게 처리하는지 확인 필요.
        // fin 서비스의 CreateAccountAuthRequest는 userId를 필수로 받음.
        // 회원가입 전단계이므로 임시 ID(0L 등)를 보내거나, fin 서비스에서 가입 없이도 인증 가능하게 처리되어 있는지 확인.
        // fin 서비스의 AccountAuthService를 보면 accountRepository.findByAccountNoWithLock을 호출함.
        // 즉, 이미 등록된 계좌여야 함. 
        // 테스트용 계좌가 fin DB에 미리 등록되어 있다고 가정하고 userId는 0으로 보냄.
        Map<String, Object> finResponse = finAccountAuthClient.requestAccountAuth(0L, request.getAccountNo(), "POCO_AUTH");
        
        Long finAccountAuthId = ((Number) finResponse.get("accountAuthId")).longValue();
        String verificationCode = (String) finResponse.get("authCode"); // 금융망에서 생성된 코드
        LocalDateTime expiresAt = LocalDateTime.parse(((String) finResponse.get("expiresAt")).replace("Z", "")); // OffsetDateTime parsing

        BankAccountVerification verification = BankAccountVerification.builder()
                .identityVerificationId(request.getIdentityVerificationId())
                .bankCode(request.getBankCode())
                .accountNo(request.getAccountNo())
                .accountHolderName(request.getAccountHolderName())
                .verificationStatus(BankAccountVerification.VerificationStatus.PENDING)
                .verificationCode(verificationCode)
                .finAccountAuthId(finAccountAuthId) // 필드 추가 필요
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

        // 금융망 API를 통해 검증 수행
        finAccountAuthClient.verifyAccountAuth(verification.getFinAccountAuthId(), "POCO_AUTH", request.getVerificationCode());
        
        boolean isValid = true; // API 호출이 성공하면 유효한 것으로 간주
        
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
