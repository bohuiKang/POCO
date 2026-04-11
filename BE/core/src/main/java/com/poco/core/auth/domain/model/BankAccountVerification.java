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
@Table(name = "bank_account_verifications")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
public class BankAccountVerification {

    public VerificationStatus getVerificationStatus() {
        return verificationStatus;
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "bank_account_verification_id")
    private Long bankAccountVerificationId;

    @Column(name = "identity_verification_id", nullable = false)
    private Long identityVerificationId;

    @Column(name = "bank_code", nullable = false, length = 20)
    private String bankCode;

    @Column(name = "account_no", nullable = false, length = 50)
    private String accountNo;

    @Column(name = "account_holder_name", nullable = false, length = 100)
    private String accountHolderName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private VerificationStatus verificationStatus;

    @Column(nullable = false)
    private LocalDateTime expiresAt;

    @Column(name = "verification_code", length = 10)
    private String verificationCode;

    @Column(name = "fin_account_auth_id")
    private Long finAccountAuthId;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @Builder
    public BankAccountVerification(Long identityVerificationId, String bankCode, String accountNo, String accountHolderName, VerificationStatus verificationStatus, String verificationCode, Long finAccountAuthId, LocalDateTime expiresAt) {
        this.identityVerificationId = identityVerificationId;
        this.bankCode = bankCode;
        this.accountNo = accountNo;
        this.accountHolderName = accountHolderName;
        this.verificationStatus = verificationStatus;
        this.verificationCode = verificationCode;
        this.finAccountAuthId = finAccountAuthId;
        this.expiresAt = expiresAt;
    }

    public void complete() {
        this.verificationStatus = VerificationStatus.COMPLETED;
    }

    public enum VerificationStatus {
        PENDING, COMPLETED, FAILED
    }
}
