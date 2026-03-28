package com.poco.core.auth.application.service;

import com.poco.core.auth.api.request.CreateIdentityVerificationRequest;
import com.poco.core.auth.api.response.IdentityVerificationResponse;
import com.poco.core.auth.domain.model.IdentityVerification;
import com.poco.core.auth.domain.repository.IdentityVerificationRepository;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.infrastructure.client.SmsClient;
import com.poco.core.trustedbrowser.api.facade.TrustedBrowserQueryFacade;
import com.poco.core.trustedbrowser.api.facade.TrustedBrowserCommandFacade;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.security.JwtTokenProvider;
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
    private final TrustedBrowserCommandFacade trustedBrowserCommandFacade;
    private final SmsClient smsClient;
    private final StringRedisTemplate redisTemplate;
    private final JwtTokenProvider jwtTokenProvider;

    private static final String VERIFICATION_KEY_PREFIX = "auth:identity:";
    private static final long VERIFICATION_TTL_MINUTES = 5;

    @Transactional
    public IdentityVerificationResponse createIdentityVerification(CreateIdentityVerificationRequest request) {
        // 1. 중복 확인 (테스트를 위해 임시 주석 처리)
        /*
        if (identityVerificationRepository.existsByNameAndPhoneNumberAndVerificationStatus(
                request.getName(), request.getPhoneNumber(), IdentityVerification.VerificationStatus.PENDING)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "동일 사용자에 대해 진행 중인 본인 확인이 이미 존재합니다.");
        }
        */

        // 2. 인증번호(OTP) 생성 (6자리 랜덤 숫자)
        String verificationCode = String.format("%06d", (int) (Math.random() * 1000000));

        // [BACKDOOR] "어드민"이고 "01111111111"인 경우 SMS 발송 생략
        boolean isBackdoor = "어드민".equals(request.getName()) && "01111111111".equals(request.getPhoneNumber());

        // 3. 실제 SMS 발송 (백도어가 아닌 경우에만)
        if (!isBackdoor) {
            smsClient.sendVerificationCode(request.getPhoneNumber(), verificationCode);
        }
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
        String redisKey = VERIFICATION_KEY_PREFIX + savedVerification.getIdentityVerificationId();
        redisTemplate.opsForValue().set(redisKey, verificationCode, VERIFICATION_TTL_MINUTES, TimeUnit.MINUTES);

        // 5. 사용자 가입 여부 및 신뢰 브라우저 여부에 따라 다음 단계 결정
        Optional<User> user = userRepository.findByPhoneNumber(request.getPhoneNumber());
        boolean userExists = user.isPresent();
        boolean trustedBrowser = user.isPresent() &&
                trustedBrowserQueryFacade.isTrustedBrowser(user.get().getUserId(), request.getBrowserToken());
        
        String nextAction = determineNextAction(userExists, trustedBrowser);

        String accessToken = null;
        String refreshToken = null;
        String onboardingStatus = null;

        // 신뢰 브라우저인 경우 즉시 토큰 발급 (OTP 스킵 가능하도록)
        if (trustedBrowser) {
            User existingUser = user.get();
            accessToken = jwtTokenProvider.createLevel1AccessToken(existingUser.getUserId());
            refreshToken = jwtTokenProvider.createRefreshToken(existingUser.getUserId());
            onboardingStatus = existingUser.getOnboardingStatus().name();
        }

        // 6. 응답 반환
        return IdentityVerificationResponse.builder()
                .identityVerificationId(savedVerification.getIdentityVerificationId())
                .verificationStatus(savedVerification.getVerificationStatus().name())
                .userExists(userExists)
                .trustedBrowser(trustedBrowser)
                .nextAction(nextAction)
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .onboardingStatus(onboardingStatus)
                .build();
    }

    @Transactional(readOnly = true)
    public IdentityVerificationResponse getIdentityVerification(Long id) {
        IdentityVerification verification = identityVerificationRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "본인 확인 요청을 찾을 수 없습니다."));
        
        Optional<User> user = userRepository.findByPhoneNumber(verification.getPhoneNumber());
        boolean userExists = user.isPresent();
        boolean trustedBrowser = user.isPresent() &&
                trustedBrowserQueryFacade.isTrustedBrowser(user.get().getUserId(), verification.getBrowserToken());
        
        return IdentityVerificationResponse.builder()
                .identityVerificationId(verification.getIdentityVerificationId())
                .verificationStatus(verification.getVerificationStatus().name())
                .userExists(userExists)
                .trustedBrowser(trustedBrowser)
                .nextAction(determineNextAction(userExists, trustedBrowser))
                .build();
    }

    @Transactional
    public IdentityVerificationResponse verifyIdentityVerification(Long id, String code) {
        IdentityVerification verification = identityVerificationRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "본인 확인 요청을 찾을 수 없습니다."));

        String redisKey = VERIFICATION_KEY_PREFIX + id;
        String status = redisTemplate.opsForValue().get(redisKey);

        if (status == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증 가능 시간이 만료되었거나 존재하지 않는 인증 요청입니다.");
        }

        // [BACKDOOR] "어드민"이고 "01111111111"인 경우 인증코드 생략 통과
        boolean isBackdoor = "어드민".equals(verification.getName()) && "01111111111".equals(verification.getPhoneNumber());

        // 인증 성공 여부 및 유저 존재 여부 확인을 위한 로직 시작
        if (!"VERIFIED".equals(status)) {
            // 2. 인증번호 일치 여부 확인 (백도어가 아닐 때만 검사)
            if (!isBackdoor && !status.equals(code)) {
                throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증번호가 일치하지 않습니다.");
            }
            // 3. 검증 성공 시 상태 변경: PENDING → VERIFIED (Redis & RDS)
            redisTemplate.opsForValue().set(redisKey, "VERIFIED", VERIFICATION_TTL_MINUTES, TimeUnit.MINUTES);
            verification.verify();
            identityVerificationRepository.save(verification);
        }

        // 4. 유저 존재 여부 및 다음 단계 결정 (로그인 토큰 발급 포함)
        Optional<User> user = userRepository.findByPhoneNumber(verification.getPhoneNumber());
        boolean userExists = user.isPresent();
        boolean trustedBrowser = user.isPresent() &&
                trustedBrowserQueryFacade.isTrustedBrowser(user.get().getUserId(), verification.getBrowserToken());
        
        String nextAction = determineNextAction(userExists, trustedBrowser);
        
        String accessToken = null;
        String refreshToken = null;
        String onboardingStatus = null;
        String browserToken = null;
        
        // 이미 가입된 유저라면 즉시 토큰 발급 (로그인 처리) 및 상태 조회, 신뢰 브라우저 등록
        if (userExists) {
            User existingUser = user.get();
            accessToken = jwtTokenProvider.createLevel1AccessToken(existingUser.getUserId());
            refreshToken = jwtTokenProvider.createRefreshToken(existingUser.getUserId());
            onboardingStatus = existingUser.getOnboardingStatus() != null ? existingUser.getOnboardingStatus().name() : null;
            
            // 신뢰 브라우저로 자동 등록하고 생성된 토큰을 클라이언트에 전달
            browserToken = trustedBrowserCommandFacade.registerTrustedBrowser(existingUser.getUserId(), "POCO Web Browser");
        }

        return IdentityVerificationResponse.builder()
                .identityVerificationId(verification.getIdentityVerificationId())
                .verificationStatus("VERIFIED")
                .userExists(userExists)
                .trustedBrowser(trustedBrowser)
                .nextAction(nextAction)
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .onboardingStatus(onboardingStatus)
                .browserToken(browserToken)
                .build();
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
