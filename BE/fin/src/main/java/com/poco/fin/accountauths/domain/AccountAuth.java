package com.poco.fin.accountauths.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.OffsetDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Entity
@Table(name = "account_auths", schema = "bank_ledger")
public class AccountAuth {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_auth_id")
    private Long accountAuthId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "account_no", nullable = false, length = 50)
    private String accountNo;

    @Column(name = "auth_text", nullable = false, length = 20)
    private String authText;

    @Column(name = "auth_code", nullable = false, length = 4)
    private String authCode;

    @Column(name = "transaction_unique_no", nullable = false, length = 100)
    private String transactionUniqueNo;

    @Column(nullable = false, length = 30)
    private String status;

    @Column(name = "expires_at", nullable = false)
    private OffsetDateTime expiresAt;

    @Column(name = "verified_at")
    private OffsetDateTime verifiedAt;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Builder
    public AccountAuth(Long userId, String accountNo, String authText, String authCode,
                        String transactionUniqueNo, OffsetDateTime expiresAt) {
        this.userId = userId;
        this.accountNo = accountNo;
        this.authText = authText;
        this.authCode = authCode;
        this.transactionUniqueNo = transactionUniqueNo;
        this.expiresAt = expiresAt;
        this.status = "PENDING";
    }

    public boolean isExpired() {
        return OffsetDateTime.now().isAfter(this.expiresAt);
    }

    public void verify() {
        this.status = "VERIFIED";
        this.verifiedAt = OffsetDateTime.now();
    }

    public void fail() {
        this.status = "FAILED";
    }
}
