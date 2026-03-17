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
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 20)
    private String phoneNumber;

    @Column(name = "browser_token", length = 255)
    private String browserToken;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private VerificationStatus verificationStatus;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @Builder
    public IdentityVerification(String name, String phoneNumber, String browserToken, VerificationStatus verificationStatus) {
        this.name = name;
        this.phoneNumber = phoneNumber;
        this.browserToken = browserToken;
        this.verificationStatus = verificationStatus;
    }

    public void verify() {
        this.verificationStatus = VerificationStatus.VERIFIED;
    }

    public enum VerificationStatus {
        PENDING, VERIFIED
    }
}
