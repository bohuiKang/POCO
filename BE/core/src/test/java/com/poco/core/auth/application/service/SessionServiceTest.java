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
class SessionServiceTest {

    @InjectMocks
    private SessionService sessionService;

    @Mock
    private SessionRepository sessionRepository;
    @Mock
    private JwtTokenProvider jwtTokenProvider;
    @Mock
    private CertificateQueryFacade certificateQueryFacade;
    @Mock
    private TrustedBrowserQueryFacade trustedBrowserQueryFacade;
    @Mock
    private TrustedBrowserCommandFacade trustedBrowserCommandFacade;

    @Mock
    private AuthQueryFacade authQueryFacade;
    @Mock
    private com.poco.core.auth.domain.repository.UserRepository userRepository;

    @Test
    @DisplayName("세션 생성 성공 - 신뢰 브라우저")
    void createSession_trusted_success() {
        // given
        CreateSessionRequest request = new CreateSessionRequest();
        setField(request, "phoneNumber", "01012345678");
        setField(request, "pin", "123456");
        setField(request, "browserToken", "valid-browser-token");

        com.poco.core.auth.domain.model.User user = com.poco.core.auth.domain.model.User.builder()
                .phoneNumber("01012345678")
                .identityVerificationId(1L)
                .bankAccountVerificationId(1L)
                .onboardingStatus(com.poco.core.auth.api.common.OnboardingStatus.CERTIFICATE_ISSUED)
                .build();
        setField(user, "id", 1L);

        given(userRepository.findByPhoneNumber("01012345678")).willReturn(Optional.of(user));
        given(certificateQueryFacade.verifyPin(1L, "123456")).willReturn(true);
        given(trustedBrowserQueryFacade.isTrustedBrowser(1L, "valid-browser-token")).willReturn(true);
        given(jwtTokenProvider.createLevel2AccessToken(1L)).willReturn("real-access-token");
        given(jwtTokenProvider.createRefreshToken(1L)).willReturn("real-refresh-token");
        given(sessionRepository.save(any(Session.class))).willAnswer(inv -> inv.getArgument(0));

        // when
        SessionResponse response = sessionService.createSession(request);

        // then
        assertThat(response.getSessionId()).isNotBlank();
        assertThat(response.isTrustedBrowserRegistered()).isFalse();
        assertThat(response.getBrowserToken()).isEqualTo("valid-browser-token");
    }

    @Test
    @DisplayName("세션 생성 성공 - 신규 브라우저 (추가 인증 완료)")
    void createSession_newBrowser_success() {
        // given
        CreateSessionRequest request = new CreateSessionRequest();
        setField(request, "phoneNumber", "01012345678");
        setField(request, "pin", "123456");
        setField(request, "browserToken", null);
        setField(request, "identityVerificationId", 1L);

        com.poco.core.auth.domain.model.User user = com.poco.core.auth.domain.model.User.builder()
                .phoneNumber("01012345678")
                .identityVerificationId(1L)
                .bankAccountVerificationId(1L)
                .onboardingStatus(com.poco.core.auth.api.common.OnboardingStatus.CERTIFICATE_ISSUED)
                .build();
        setField(user, "id", 1L);

        given(userRepository.findByPhoneNumber("01012345678")).willReturn(Optional.of(user));
        given(certificateQueryFacade.verifyPin(1L, "123456")).willReturn(true);
        given(authQueryFacade.isIdentityVerified(1L)).willReturn(true);
        given(trustedBrowserQueryFacade.isTrustedBrowser(1L, null)).willReturn(false);
        given(trustedBrowserCommandFacade.registerTrustedBrowser(eq(1L), any())).willReturn("new-browser-token");
        given(jwtTokenProvider.createLevel2AccessToken(1L)).willReturn("real-access-token");
        given(jwtTokenProvider.createRefreshToken(1L)).willReturn("real-refresh-token");
        given(sessionRepository.save(any(Session.class))).willAnswer(inv -> inv.getArgument(0));

        // when
        SessionResponse response = sessionService.createSession(request);

        // then
        assertThat(response.getSessionId()).isNotBlank();
        assertThat(response.isTrustedBrowserRegistered()).isTrue();
        assertThat(response.getBrowserToken()).isEqualTo("new-browser-token");
    }

    @Test
    @DisplayName("세션 생성 실패 - 신규 브라우저 (추가 인증 정보 없음)")
    void createSession_newBrowser_noAuth_throwsException() {
        // given
        CreateSessionRequest request = new CreateSessionRequest();
        setField(request, "phoneNumber", "01012345678");
        setField(request, "pin", "123456");

        com.poco.core.auth.domain.model.User user = com.poco.core.auth.domain.model.User.builder()
                .phoneNumber("01012345678")
                .identityVerificationId(1L)
                .bankAccountVerificationId(1L)
                .onboardingStatus(com.poco.core.auth.api.common.OnboardingStatus.CERTIFICATE_ISSUED)
                .build();
        setField(user, "id", 1L);

        given(userRepository.findByPhoneNumber("01012345678")).willReturn(Optional.of(user));
        given(certificateQueryFacade.verifyPin(1L, "123456")).willReturn(true);
        given(trustedBrowserQueryFacade.isTrustedBrowser(1L, null)).willReturn(false);

        // when & then
        assertThatThrownBy(() -> sessionService.createSession(request))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.NEW_BROWSER_AUTH_REQUIRED));
    }

    @Test
    @DisplayName("세션 상태 조회 성공 - ACTIVE 상태")
    void getSession_active_success() {
        // given
        Session session = Session.builder()
                .sessionId("sess_abc123")
                .userId(1L)
                .status(Session.SessionStatus.ACTIVE)
                .accessToken("access-token")
                .refreshToken("refresh-token")
                .expiresAt(LocalDateTime.now().plusHours(1))
                .build();
        given(sessionRepository.findBySessionId("sess_abc123")).willReturn(Optional.of(session));

        // when
        SessionStatusResponse response = sessionService.getSession("sess_abc123");

        // then
        assertThat(response.getSessionId()).isEqualTo("sess_abc123");
        assertThat(response.getSessionStatus()).isEqualTo("ACTIVE");
        assertThat(response.getUserId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("존재하지 않는 세션 조회 시 예외 발생")
    void getSession_notFound_throwsException() {
        // given
        given(sessionRepository.findBySessionId("invalid-id")).willReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> sessionService.getSession("invalid-id"))
                .isInstanceOf(CustomException.class)
                .satisfies(ex -> assertThat(((CustomException) ex).getErrorCode()).isEqualTo(ErrorCode.USER_NOT_FOUND));
    }

    @Test
    @DisplayName("세션 삭제(로그아웃) 성공")
    void deleteSession_success() {
        // given
        Session session = Session.builder()
                .sessionId("sess_abc123")
                .userId(1L)
                .status(Session.SessionStatus.ACTIVE)
                .accessToken("access-token")
                .refreshToken("refresh-token")
                .expiresAt(LocalDateTime.now().plusHours(1))
                .build();
        given(sessionRepository.findBySessionId("sess_abc123")).willReturn(Optional.of(session));

        // when
        sessionService.deleteSession("sess_abc123");

        // then
        assertThat(session.getStatus()).isEqualTo(Session.SessionStatus.EXPIRED);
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
