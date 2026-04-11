package com.poco.core.auth.domain.model;

import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.redis.core.RedisHash;
import org.springframework.data.redis.core.TimeToLive;
import org.springframework.data.redis.core.index.Indexed;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@RedisHash(value = "session")
public class Session {

    @Id
    private String sessionId;

    @Indexed
    private Long userId;

    private SessionStatus status;

    private String accessToken;

    private String refreshToken;

    private LocalDateTime expiresAt;

    @TimeToLive
    private Long ttl;

    private LocalDateTime createdAt;

    @Builder
    public Session(String sessionId, Long userId, SessionStatus status, String accessToken, String refreshToken, LocalDateTime expiresAt) {
        this.sessionId = sessionId;
        this.userId = userId;
        this.status = status;
        this.accessToken = accessToken;
        this.refreshToken = refreshToken;
        this.expiresAt = expiresAt;
        this.createdAt = LocalDateTime.now();
        // 만료 시간까지의 초(Seconds) 계산하여 TTL 설정
        this.ttl = java.time.Duration.between(LocalDateTime.now(), expiresAt).getSeconds();
    }

    public void expire() {
        this.status = SessionStatus.EXPIRED;
        this.ttl = 0L; // 즉시 만료
    }

    public boolean isExpired() {
        return this.status == SessionStatus.EXPIRED || LocalDateTime.now().isAfter(this.expiresAt);
    }

    public enum SessionStatus {
        ACTIVE, EXPIRED
    }
}
