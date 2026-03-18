package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateIdentityVerificationRequest;
import com.poco.core.auth.api.response.IdentityVerificationResponse;
import com.poco.core.auth.domain.model.IdentityVerification;
import com.poco.core.auth.domain.repository.IdentityVerificationRepository;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.infrastructure.client.SmsClient;
import com.poco.core.trustedbrowser.api.facade.TrustedBrowserQueryFacade;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class IdentityVerificationService {

    private final IdentityVerificationRepository identityVerificationRepository;
    private final UserRepository userRepository;
    private final TrustedBrowserQueryFacade trustedBrowserQueryFacade;
    private final SmsClient smsClient;

    @Transactional
    public IdentityVerificationResponse createIdentityVerification(CreateIdentityVerificationRequest request) {
        // 1. 중복 확인 (이미 진행 중인 인증 요청이 있는지 체크)
        if (identityVerificationRepository.existsByNameAndPhoneNumberAndVerificationStatus(
                request.getName(), request.getPhoneNumber(), IdentityVerification.VerificationStatus.PENDING)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "동일 사용자에 대해 진행 중인 본인 확인이 이미 존재합니다.");
        }

        // 2. 인증번호 생성 및 만료 시간 설정 (5분)
        String verificationCode = String.valueOf(ThreadLocalRandom.current().nextInt(100000, 1000000));
        LocalDateTime expiredAt = LocalDateTime.now().plusMinutes(5);

        // 3. SMS 발송
        smsClient.sendVerificationCode(request.getPhoneNumber(), verificationCode);

        // 4. 새로운 본인 확인 요청 생성 및 저장
        IdentityVerification verification = IdentityVerification.builder()
                .name(request.getName())
                .phoneNumber(request.getPhoneNumber())
                .browserToken(request.getBrowserToken())
                .verificationCode(verificationCode)
                .expiredAt(expiredAt)
                .verificationStatus(IdentityVerification.VerificationStatus.PENDING)
                .build();
        
        IdentityVerification savedVerification = identityVerificationRepository.save(verification);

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

    @Transactional
    public void verifyIdentityVerification(Long id, String code) {
        IdentityVerification verification = identityVerificationRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "본인 확인 요청을 찾을 수 없습니다."));
        
        if (verification.getVerificationStatus() == IdentityVerification.VerificationStatus.VERIFIED) {
            return;
        }

        if (verification.isExpired()) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증번호가 만료되었습니다. 다시 요청해주세요.");
        }

        if (!verification.isValidCode(code)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증번호가 일치하지 않습니다.");
        }

        verification.verify();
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
