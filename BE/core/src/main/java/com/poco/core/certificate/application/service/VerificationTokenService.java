package com.poco.core.certificate.application.service;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.Getter;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Service
public class VerificationTokenService {

    private final ConcurrentHashMap<String, TokenInfo> tokenStore = new ConcurrentHashMap<>();
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();

    public VerificationTokenService() {
        // 주기적으로 만료된 토큰 정리 (1분마다)
        scheduler.scheduleAtFixedRate(this::cleanupExpiredTokens, 1, 1, TimeUnit.MINUTES);
    }

    public String issueToken(Long userId, String targetAction) {
        String token = UUID.randomUUID().toString();
        // 3분간 유효한 토큰
        TokenInfo info = new TokenInfo(userId, targetAction, LocalDateTime.now().plusMinutes(3));
        tokenStore.put(token, info);
        return token;
    }

    public void verifyAndConsumeToken(Long userId, String token, String expectedAction) {
        TokenInfo info = tokenStore.get(token);

        if (info == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "유효하지 않거나 만료된 검증 토큰입니다.");
        }

        if (info.getExpiresAt().isBefore(LocalDateTime.now())) {
            tokenStore.remove(token);
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "검증 토큰이 만료되었습니다.");
        }

        if (!info.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN, "토큰 소유자가 일치하지 않습니다.");
        }

        if (!info.getTargetAction().equals(expectedAction)) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "토큰의 대상 액션(" + info.getTargetAction() + ")이 올바르지 않습니다.");
        }

        // 1회 사용 시 즉시 파기 (소진)
        tokenStore.remove(token);
    }

    private void cleanupExpiredTokens() {
        LocalDateTime now = LocalDateTime.now();
        tokenStore.entrySet().removeIf(entry -> entry.getValue().getExpiresAt().isBefore(now));
    }

    @Getter
    private static class TokenInfo {
        private final Long userId;
        private final String targetAction;
        private final LocalDateTime expiresAt;

        public TokenInfo(Long userId, String targetAction, LocalDateTime expiresAt) {
            this.userId = userId;
            this.targetAction = targetAction;
            this.expiresAt = expiresAt;
        }
    }
}
