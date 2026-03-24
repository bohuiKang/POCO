package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateBankAccountVerificationRequest;
import com.poco.core.auth.api.request.SubmitBankAccountVerificationRequest;
import com.poco.core.auth.api.response.BankAccountVerificationResponse;
import com.poco.core.auth.api.response.BankAccountVerificationSubmitResponse;
import com.poco.core.auth.domain.model.BankAccountVerification;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.BankAccountVerificationRepository;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.auth.infrastructure.client.FinAccountAuthClient;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class BankAccountVerificationService {

    private final BankAccountVerificationRepository bankAccountVerificationRepository;
    private final UserRepository userRepository;
    private final FinAccountAuthClient finAccountAuthClient;
    private final StringRedisTemplate redisTemplate;

    private static final String BANK_VERIFICATION_KEY_PREFIX = "auth:bank:";

    @Transactional
    public BankAccountVerificationResponse createBankAccountVerification(Long userId, CreateBankAccountVerificationRequest request) {
        // 1. 중복 확인: 이미 완료된 인증 요청이 있는지 체크
        if (bankAccountVerificationRepository.existsByIdentityVerificationIdAndVerificationStatus(
                request.getIdentityVerificationId(), BankAccountVerification.VerificationStatus.COMPLETED)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "이미 완료된 1원 송금 인증이 존재합니다.");
        }

        // 2. 1원 송금 실행 (금융망 API 호출)
        Map<String, Object> finResponse = finAccountAuthClient.requestAccountAuth(userId, request.getAccountNo(), "POCO_AUTH");
        
        Long finAccountAuthId = ((Number) finResponse.get("accountAuthId")).longValue();
        String verificationCode = (String) finResponse.get("authCode"); // 금융망에서 생성된 코드
        log.info("### [Verification Code] for User {}: {}", userId, verificationCode);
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

        // Redis에 상태 저장 (상태와 만료 시간 동기화)
        long ttlSeconds = Duration.between(LocalDateTime.now(), expiresAt).getSeconds();
        if (ttlSeconds > 0) {
            String redisKey = BANK_VERIFICATION_KEY_PREFIX + saved.getBankAccountVerificationId();
            redisTemplate.opsForValue().set(redisKey, "PENDING", Duration.ofSeconds(ttlSeconds));
        }

        return BankAccountVerificationResponse.builder()
                .bankAccountVerificationId(saved.getBankAccountVerificationId())
                .verificationStatus(saved.getVerificationStatus().name())
                .requestedAt(saved.getCreatedAt())
                .expiresAt(saved.getExpiresAt())
                .build();
    }

    @Transactional
    public BankAccountVerificationSubmitResponse submitVerificationCode(Long bankAccountVerificationId, SubmitBankAccountVerificationRequest request) {
        BankAccountVerification verification = bankAccountVerificationRepository.findById(bankAccountVerificationId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "1원 송금 인증 요청을 찾을 수 없습니다."));

        String redisKey = BANK_VERIFICATION_KEY_PREFIX + bankAccountVerificationId;
        String status = redisTemplate.opsForValue().get(redisKey);

        if (status == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증 가능 시간이 만료되었거나 존재하지 않는 인증 요청입니다.");
        }

        if ("COMPLETED".equals(status)) {
            return BankAccountVerificationSubmitResponse.builder()
                    .bankAccountVerificationId(verification.getBankAccountVerificationId())
                    .verificationStatus(verification.getVerificationStatus().name())
                    .verifiedAt(LocalDateTime.now()) // 실제 저장된 시간은 알 수 없으나 이미 완료됨
                    .build();
        }

        // 금융망 API를 통해 검증 수행 및 은행 사용자 ID 획득
        Map<String, Object> finVerifyResponse = finAccountAuthClient.verifyAccountAuth(verification.getFinAccountAuthId(), "POCO_AUTH", request.getVerificationCode());
        Long bankUserId = ((Number) finVerifyResponse.get("userId")).longValue();

        // 4. 상태 변경: PENDING → COMPLETED (Redis & RDS)
        redisTemplate.opsForValue().set(redisKey, "COMPLETED", Duration.ofHours(1)); // 완료 상태는 잠시 유지
        
        verification.complete();
        bankAccountVerificationRepository.save(verification); // 명시적 저장 (이후 예외 rollback 방지)

        // 5. 사용자와 은행 계정 연동 (bankUserId 저장)
        // identityVerificationId로 user 조회 (bankAccountVerificationId는 PIN 설정 후에야 세팅되므로 사용 불가)
        try {
            // 기존에 같은 bank_user_id가 다른 user에 매핑된 경우 해제 (UNIQUE 충돌 방지)
            userRepository.findByBankUserId(bankUserId).ifPresent(existingUser -> {
                existingUser.linkBankUser(null);
                userRepository.save(existingUser);
            });

            userRepository.findByIdentityVerificationId(verification.getIdentityVerificationId()).ifPresent(user -> {
                user.linkBankUser(bankUserId);
                userRepository.save(user);
            });
        } catch (Exception e) {
            // bank_user_id 연동 실패는 치명적이지 않음 - 로그만 남기고 계속
            log.warn("bank_user_id 연동 실패 (identityVerificationId={}): {}", verification.getIdentityVerificationId(), e.getMessage());
        }

        LocalDateTime verifiedAt = LocalDateTime.now();

        return BankAccountVerificationSubmitResponse.builder()
                .bankAccountVerificationId(verification.getBankAccountVerificationId())
                .verificationStatus(verification.getVerificationStatus().name())
                .verifiedAt(verifiedAt)
                .build();
    }

    @Transactional(readOnly = true)
    public BankAccountVerificationResponse getBankAccountVerification(Long bankAccountVerificationId) {
        BankAccountVerification verification = bankAccountVerificationRepository.findById(bankAccountVerificationId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "1원 송금 인증 요청을 찾을 수 없습니다."));

        return BankAccountVerificationResponse.builder()
                .bankAccountVerificationId(verification.getBankAccountVerificationId())
                .verificationStatus(verification.getVerificationStatus().name())
                .requestedAt(verification.getCreatedAt())
                .expiresAt(verification.getExpiresAt())
                .build();
    }
}
