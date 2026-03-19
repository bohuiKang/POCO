package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateIdentityVerificationRequest;
import com.poco.core.auth.api.response.IdentityVerificationResponse;
import com.poco.core.auth.domain.model.IdentityVerification;
import com.poco.core.auth.domain.repository.IdentityVerificationRepository;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.infrastructure.client.FinIdentityVerificationClient;
import com.poco.core.auth.infrastructure.client.SmsClient;
import com.poco.core.trustedbrowser.api.facade.TrustedBrowserQueryFacade;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import java.util.concurrent.TimeUnit;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class IdentityVerificationService {

    private final IdentityVerificationRepository identityVerificationRepository;
    private final UserRepository userRepository;
    private final TrustedBrowserQueryFacade trustedBrowserQueryFacade;
    private final FinIdentityVerificationClient finIdentityVerificationClient;
    private final SmsClient smsClient;
    private final StringRedisTemplate redisTemplate;

    private static final String VERIFICATION_KEY_PREFIX = "auth:identity:";
    private static final long VERIFICATION_TTL_MINUTES = 5;

    @Transactional
    public IdentityVerificationResponse createIdentityVerification(CreateIdentityVerificationRequest request) {
        // 1. 중복 확인
        if (identityVerificationRepository.existsByNameAndPhoneNumberAndVerificationStatus(
                request.getName(), request.getPhoneNumber(), IdentityVerification.VerificationStatus.PENDING)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "동일 사용자에 대해 진행 중인 본인 확인이 이미 존재합니다.");
        }

        // 2. 인증번호(OTP) 생성 (6자리 랜덤 숫자)
        String verificationCode = String.format("%06d", (int) (Math.random() * 1000000));

        // 3. 금융망 본인확인 요청 및 실제 SMS 발송
        finIdentityVerificationClient.requestIdentityVerification(request.getName(), request.getPhoneNumber());
        smsClient.sendVerificationCode(request.getPhoneNumber(), verificationCode);

        // 4. 본인 확인 요청 기록 저장 (RDS)
        IdentityVerification verification = IdentityVerification.builder()
                .name(request.getName())
                .phoneNumber(request.getPhoneNumber())
                .browserToken(request.getBrowserToken())
                .expiredAt(LocalDateTime.now().plusMinutes(VERIFICATION_TTL_MINUTES))
                .verificationStatus(IdentityVerification.VerificationStatus.PENDING)
                .build();
        
        IdentityVerification savedVerification = identityVerificationRepository.save(verification);

        // 5. Redis에 인증번호 및 필드 저장 (자동 만료 활용)
        String redisKey = VERIFICATION_KEY_PREFIX + savedVerification.getId();
        redisTemplate.opsForValue().set(redisKey, verificationCode, VERIFICATION_TTL_MINUTES, TimeUnit.MINUTES);

        // 5. 사용자 가입 여부 및 신뢰 브라우저 여부에 따라 다음 단계 결정
        Optional<User> user = userRepository.findByPhoneNumber(request.getPhoneNumber());
        boolean userExists = user.isPresent();
        boolean trustedBrowser = user.isPresent() &&
                trustedBrowserQueryFacade.isTrustedBrowser(user.get().getId(), request.getBrowserToken());
        
        String nextAction = determineNextAction(userExists, trustedBrowser);

        // 6. 응답 반환
        return IdentityVerificationResponse.builder()
                .identityVerificationId(savedVerification.getId())
                .verificationStatus(savedVerification.getVerificationStatus().name())
                .userExists(userExists)
                .trustedBrowser(trustedBrowser)
                .nextAction(nextAction)
                .build();
    }

    @Transactional(readOnly = true)
    public IdentityVerificationResponse getIdentityVerification(Long id) {
        IdentityVerification verification = identityVerificationRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "본인 확인 요청을 찾을 수 없습니다."));
        
        Optional<User> user = userRepository.findByPhoneNumber(verification.getPhoneNumber());
        boolean userExists = user.isPresent();
        boolean trustedBrowser = user.isPresent() &&
                trustedBrowserQueryFacade.isTrustedBrowser(user.get().getId(), verification.getBrowserToken());
        
        return IdentityVerificationResponse.builder()
                .identityVerificationId(verification.getId())
                .verificationStatus(verification.getVerificationStatus().name())
                .userExists(userExists)
                .trustedBrowser(trustedBrowser)
                .nextAction(determineNextAction(userExists, trustedBrowser))
                .build();
    }

    @Transactional
    public void verifyIdentityVerification(Long id, String code) {
        IdentityVerification verification = identityVerificationRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "본인 확인 요청을 찾을 수 없습니다."));

        String redisKey = VERIFICATION_KEY_PREFIX + id;
        String status = redisTemplate.opsForValue().get(redisKey);

        if (status == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증 가능 시간이 만료되었거나 존재하지 않는 인증 요청입니다.");
        }

        if ("VERIFIED".equals(status)) {
            return;
        }

        // 1. Redis에서 발송되었던 실제 인증번호(storedCode) 조회
        String storedCode = status; // Redis에 "PENDING" 대신 생성된 verificationCode를 저장했음

        // 2. 인증번호 일치 여부 확인
        if (!storedCode.equals(code)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증번호가 일치하지 않습니다.");
        }

        // 3. 금융망에도 최종 검증 요청 (상호 정합성 확인)
        finIdentityVerificationClient.verifyIdentityVerification(verification.getName(), verification.getPhoneNumber(), code);

        // 5. 검증 성공 시 상태 변경: PENDING → VERIFIED (Redis & RDS)
        redisTemplate.opsForValue().set(redisKey, "VERIFIED", VERIFICATION_TTL_MINUTES, TimeUnit.MINUTES);
        verification.verify();
        identityVerificationRepository.save(verification);
    }

    private String determineNextAction(boolean userExists, boolean trustedBrowser) {
        if (!userExists) {
            return "JOIN";
        }
        if (trustedBrowser) {
            return "LOGIN";
        }
        return "MFA_REQUIRED";
    }
}
