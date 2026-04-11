package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.CreateSessionRequest;
import com.poco.core.auth.api.response.SessionResponse;
import com.poco.core.auth.api.response.SessionStatusResponse;
import com.poco.core.auth.application.service.SessionService;
import com.poco.core.global.response.BaseResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.time.Duration;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Session", description = "세션 관리 API")
@RestController
@RequestMapping("/api/v1/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final SessionService sessionService;

    @Operation(summary = "✨ 로그인 (세션 생성)")
    @PostMapping
    public ResponseEntity<BaseResponse<SessionResponse>> createSession(@Valid @RequestBody CreateSessionRequest request) {
        SessionResponse response = sessionService.createSession(request);
        
        // Refresh Token을 HttpOnly 쿠키로 설정 (보안 강화)
        ResponseCookie refreshTokenCookie = ResponseCookie.from("refreshToken", response.getRefreshToken())
                .httpOnly(true)
                .secure(true) // HTTPS 환경 권장
                .path("/")
                .maxAge(Duration.ofDays(14))
                .sameSite("Strict")
                .build();

        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.getSessionId())
                .toUri();
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.SET_COOKIE, refreshTokenCookie.toString())
                .location(location)
                .body(BaseResponse.ok(response));
    }

    @GetMapping("/{sessionId}")
    public BaseResponse<SessionStatusResponse> getSession(@PathVariable String sessionId) {
        return BaseResponse.ok(sessionService.getSession(sessionId));
    }

    @DeleteMapping("/{sessionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSession(@PathVariable String sessionId) {
        sessionService.deleteSession(sessionId);
    }

    @PostMapping("/refresh")
    public ResponseEntity<BaseResponse<SessionResponse>> refreshSession(
            @CookieValue(value = "refreshToken", required = false) String refreshToken) {
        
        if (refreshToken == null) {
            throw new com.poco.core.global.exception.CustomException(
                    com.poco.core.global.exception.ErrorCode.INVALID_INPUT_VALUE, "리프레시 토큰이 없습니다.");
        }

        SessionResponse response = sessionService.refreshSession(refreshToken);
        
        return ResponseEntity.ok(BaseResponse.ok(response));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(value = "refreshToken", required = false) String refreshToken) {
        
        if (refreshToken != null) {
            try {
                sessionService.logout(refreshToken);
            } catch (Exception e) {
                // Ignore invalid token
            }
        }
        
        ResponseCookie deleteCookie = ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(true)
                .path("/")
                .maxAge(0) // Cookies are removed
                .sameSite("Strict")
                .build();
                
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, deleteCookie.toString())
                .build();
    }
}
