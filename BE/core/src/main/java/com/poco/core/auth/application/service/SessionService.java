package com.poco.core.auth.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.auth.api.request.CreateSessionRequest;
import com.poco.core.auth.api.response.SessionResponse;
import com.poco.core.auth.api.response.SessionStatusResponse;
import com.poco.core.auth.domain.model.Session;
import com.poco.core.auth.domain.repository.SessionRepository;
import com.poco.core.certificate.api.facade.CertificateQueryFacade;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.security.JwtTokenProvider;
import com.poco.core.trustedbrowser.api.facade.TrustedBrowserCommandFacade;
import com.poco.core.trustedbrowser.api.facade.TrustedBrowserQueryFacade;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.auth.domain.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SessionService {

    private final SessionRepository sessionRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final CertificateQueryFacade certificateQueryFacade;
    private final TrustedBrowserQueryFacade trustedBrowserQueryFacade;
    private final TrustedBrowserCommandFacade trustedBrowserCommandFacade;
    private final AuthQueryFacade authQueryFacade;
    private final UserRepository userRepository;
    private final StringRedisTemplate redisTemplate;

    private static final String REFRESH_TOKEN_KEY_PREFIX = "auth:refresh:";
    private static final long REFRESH_TOKEN_TTL_DAYS = 14;

    @Transactional
    public SessionResponse createSession(CreateSessionRequest request) {
        // 0. 휴대폰번호로 사용자 조회
        User user = userRepository.findByPhoneNumber(request.getPhoneNumber())
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "가입된 사용자가 아닙니다."));
        Long userId = user.getUserId();

        // 1. 인증서 PIN 검증 (실제 구현)
        boolean valid = certificateQueryFacade.verifyPin(userId, request.getPin());
        if(!valid) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증서 PIN이 올바르지 않습니다.");
        }
        
        // 2. 신규 브라우저 추가 인증 여부 체크
        boolean isTrusted = trustedBrowserQueryFacade.isTrustedBrowser(userId, request.getBrowserToken());
        String newBrowserToken = request.getBrowserToken();
        boolean trustedBrowserRegistered = false;

        if (!isTrusted) {
            // 신규 브라우저인 경우 추가 본인 인증 여부 확인
            if (request.getIdentityVerificationId() == null || !authQueryFacade.isIdentityVerified(request.getIdentityVerificationId())) {
                throw new CustomException(ErrorCode.NEW_BROWSER_AUTH_REQUIRED, "신규 브라우저 등록을 위해 본인 인증이 필요합니다.");
            }
            
            // 신규 브라우저 등록
            String label = request.getBrowserLabel() != null ? request.getBrowserLabel() : "Unknown Browser";
            newBrowserToken = trustedBrowserCommandFacade.registerTrustedBrowser(userId, label);
            trustedBrowserRegistered = true;
        } else {
            // 기존 신뢰 브라우저인 경우 마지막 사용 시간 업데이트
            trustedBrowserCommandFacade.updateLastUsed(userId, request.getBrowserToken());
        }

        // 3. 토큰 생성 (실제 JWT 구현)
        String sessionId = "sess_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10);
        String accessToken = jwtTokenProvider.createLevel2AccessToken(userId);
        String refreshToken = jwtTokenProvider.createRefreshToken(userId);
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(1);

        // 4. Redis에 Refresh Token 저장 (RDS Session 엔티티는 기록용으로 남기거나 제거 가능, 여기서는 Redis가 주권)
        String redisKey = REFRESH_TOKEN_KEY_PREFIX + userId;
        redisTemplate.opsForValue().set(redisKey, refreshToken, Duration.ofDays(REFRESH_TOKEN_TTL_DAYS));

        // 기록용 Session 저장 (선택 사항, 여기선 유지하되 Refresh Token은 Redis가 우선)
        Session session = Session.builder()
                .sessionId(sessionId)
                .userId(userId)
                .status(Session.SessionStatus.ACTIVE)
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresAt(expiresAt)
                .build();

        sessionRepository.save(session);

        return SessionResponse.builder()
                .sessionId(sessionId)
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresAt(expiresAt)
                .trustedBrowserRegistered(trustedBrowserRegistered)
                .browserToken(newBrowserToken)
                .build();
    }

    @Transactional
    public SessionResponse refreshSession(String refreshToken) {
        // 1. 리프레시 토큰에서 사용자 ID 추출 및 검증
        if (!jwtTokenProvider.validateToken(refreshToken)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "유효하지 않은 리프레시 토큰입니다.");
        }
        Long userId = jwtTokenProvider.getUserIdFromToken(refreshToken);

        // 2. Redis에 저장된 토큰과 일치하는지 확인
        String redisKey = REFRESH_TOKEN_KEY_PREFIX + userId;
        String storedToken = redisTemplate.opsForValue().get(redisKey);
        if (storedToken == null || !storedToken.equals(refreshToken)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "만료되었거나 유효하지 않은 세션입니다.");
        }

        // 3. 새로운 Level 1 Access Token 발급 (PIN 미인증 상태)
        String newAccessToken = jwtTokenProvider.createLevel1AccessToken(userId);
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(1);

        return SessionResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(refreshToken) // 기존 리프레시 토큰 유지 (Rotation 정책 미적용 시)
                .expiresAt(expiresAt)
                .build();
    }

    @Transactional(readOnly = true)
    public SessionStatusResponse getSession(String sessionId) {
        Session session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "세션을 찾을 수 없습니다."));

        String status = session.isExpired() ? Session.SessionStatus.EXPIRED.name() : session.getStatus().name();

        return SessionStatusResponse.builder()
                .sessionId(session.getSessionId())
                .userId(session.getUserId())
                .sessionStatus(status)
                .expiresAt(session.getExpiresAt())
                .build();
    }

    @Transactional
    public void deleteSession(String sessionId) {
        Session session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "세션을 찾을 수 없습니다."));
        session.expire();
        
        // Redis에서 Refresh Token 무효화
        String redisKey = REFRESH_TOKEN_KEY_PREFIX + session.getUserId();
        redisTemplate.delete(redisKey);
    }

    @Transactional
    public void logout(String refreshToken) {
        if (refreshToken != null && jwtTokenProvider.validateToken(refreshToken)) {
            Long userId = jwtTokenProvider.getUserIdFromToken(refreshToken);
            String redisKey = REFRESH_TOKEN_KEY_PREFIX + userId;
            redisTemplate.delete(redisKey);
        }
    }
}
