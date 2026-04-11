package com.poco.core.auth.domain.model;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Getter
@Table(name = "identity_verifications")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class IdentityVerification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "identity_verification_id")
    private Long identityVerificationId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 20)
    private String phoneNumber;

    @Column(name = "browser_token")
    private String browserToken;

    @Column(name = "verification_code", length = 10)
    private String verificationCode;

    @Column(name = "expired_at")
    private LocalDateTime expiredAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private VerificationStatus verificationStatus;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @Builder
    public IdentityVerification(String name, String phoneNumber, String browserToken, 
                                String verificationCode, LocalDateTime expiredAt, 
                                VerificationStatus verificationStatus) {
        this.name = name;
        this.phoneNumber = phoneNumber;
        this.browserToken = browserToken;
        this.verificationCode = verificationCode;
        this.expiredAt = expiredAt;
        this.verificationStatus = verificationStatus;
    }

    public boolean isExpired() {
        return LocalDateTime.now().isAfter(this.expiredAt);
    }

    public boolean isValidCode(String code) {
        return this.verificationCode != null && this.verificationCode.equals(code);
    }

    public void verify() {
        this.verificationStatus = VerificationStatus.VERIFIED;
    }

    public enum VerificationStatus {
        PENDING, VERIFIED
    }
}
