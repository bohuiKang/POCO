package com.poco.core.trustedbrowser.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "trusted_browsers", schema = "poco_core")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class TrustedBrowser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "trusted_browser_id")
    private Long trustedBrowserId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, unique = true)
    private String browserToken;

    @Column(nullable = false)
    private String browserName;

    @Column(nullable = false)
    private LocalDateTime lastUsedAt;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public void updateLastUsedAt() {
        this.lastUsedAt = LocalDateTime.now();
    }
}
