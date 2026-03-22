package com.poco.core.certificate.domain.model;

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
@Table(name = "certificates")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class Certificate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "certificate_id")
    private Long certificateId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "pin_hash", nullable = false)
    private String pinHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CertificateStatus certificateStatus;

    @Column(name = "last_authenticated_at")
    private LocalDateTime lastAuthenticatedAt;

    @CreatedDate
    @Column(name = "issued_at", updatable = false)
    private LocalDateTime issuedAt;

    @Builder
    public Certificate(Long userId, String pinHash, CertificateStatus certificateStatus) {
        this.userId = userId;
        this.pinHash = pinHash;
        this.certificateStatus = certificateStatus;
    }

    public void recordAuthentication() {
        this.lastAuthenticatedAt = LocalDateTime.now();
    }

    public void revoke() {
        this.certificateStatus = CertificateStatus.REVOKED;
    }

    public enum CertificateStatus {
        ISSUED, REVOKED, EXPIRED
    }
}
