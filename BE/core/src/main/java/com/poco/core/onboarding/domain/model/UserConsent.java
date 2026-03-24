package com.poco.core.onboarding.domain.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Getter
@Table(name = "user_consents")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class UserConsent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_consent_id")
    private Long userConsentId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 50)
    private String consentType;

    @Column(nullable = false)
    private boolean agreed;

    private LocalDateTime agreedAt;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;

    @Builder
    public UserConsent(Long userId, String consentType, boolean agreed, LocalDateTime agreedAt) {
        this.userId = userId;
        this.consentType = consentType;
        this.agreed = agreed;
        this.agreedAt = agreedAt;
    }

    public void updateAgreement(boolean agreed) {
        this.agreed = agreed;
        this.agreedAt = agreed ? LocalDateTime.now() : null;
    }
}
