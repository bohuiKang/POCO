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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Transactional
    public SessionResponse createSession(CreateSessionRequest request) {
        // 1. 인증서 PIN 검증 (실제 구현)
        boolean valid = certificateQueryFacade.verifyPin(request.getUserId(), request.getCertificatePin());
        if(!valid) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "인증서 PIN이 올바르지 않습니다.");
        }

        // 2. 신규 브라우저 추가 인증 필요 여부 체크
        boolean isTrusted = trustedBrowserQueryFacade.isTrustedBrowser(request.getUserId(), request.getBrowserToken());
        String newBrowserToken = request.getBrowserToken();
        boolean trustedBrowserRegistered = false;

        if (!isTrusted) {
            // 신규 브라우저인 경우 본인인증 완료 여부 확인
            if (request.getIdentityVerificationId() == null) {
                throw new CustomException(ErrorCode.NEW_BROWSER_AUTH_REQUIRED);
            }

            boolean identityVerified = authQueryFacade.isIdentityVerified(request.getIdentityVerificationId());
            if (!identityVerified) {
                throw new CustomException(ErrorCode.UNAUTHORIZED, "본인 인증이 완료되지 않았습니다.");
            }

            // 신규 브라우저 등록
            newBrowserToken = trustedBrowserCommandFacade.registerTrustedBrowser(request.getUserId(), "Unknown Browser");
            trustedBrowserRegistered = true;
        } else {
            // 기존 신뢰 브라우저인 경우 마지막 사용 시간 업데이트
            trustedBrowserCommandFacade.updateLastUsed(request.getUserId(), request.getBrowserToken());
        }

        // 3. 토큰 생성 (실제 JWT 구현)
        String sessionId = "sess_" + UUID.randomUUID().toString().replace("-", "").substring(0, 10);
        String accessToken = jwtTokenProvider.createAccessToken(request.getUserId());
        String refreshToken = jwtTokenProvider.createRefreshToken(request.getUserId());
        LocalDateTime expiresAt = LocalDateTime.now().plusHours(1);

        Session session = Session.builder()
                .sessionId(sessionId)
                .userId(request.getUserId())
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

    @Transactional(readOnly = true)
    public SessionStatusResponse getSession(String sessionId) {
        Session session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "세션을 찾을 수 없습니다."));

        String status = session.isExpired() ? Session.SessionStatus.EXPIRED.name() : session.getStatus().name();

        return SessionStatusResponse.builder()
                .sessionId(session.getSessionId())
                .userId(session.getUserId())
                .status(status)
                .expiresAt(session.getExpiresAt())
                .build();
    }

    @Transactional
    public void deleteSession(String sessionId) {
        Session session = sessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND, "세션을 찾을 수 없습니다."));
        session.expire();
    }
}
