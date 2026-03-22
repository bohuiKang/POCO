package com.poco.core.account.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "accounts", schema = "bank_integration")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@EntityListeners(AuditingEntityListener.class)
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_id")
    private Long accountId;

    @Column(nullable = false)
    private Long bankUserId;

    @Column(name = "fin_account_id", nullable = false)
    private Long finAccountId;

    @Column(nullable = false, length = 20)
    private String bankCode;

    @Column(nullable = false, length = 100)
    private String bankName;

    @Column(nullable = false, length = 50)
    private String accountNo;

    @Column(nullable = false, length = 100)
    private String accountName;

    @Column(length = 30)
    private String accountTypeCode;

    @Column(length = 100)
    private String accountTypeName;

    private LocalDate accountCreatedDate;

    @Column(precision = 15, scale = 2)
    private BigDecimal accountBalance;

    @Column(length = 10)
    private String currency;

    @Column(length = 30)
    private String status;

    @Builder.Default
    @Column(nullable = false)
    private boolean isMain = false;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public void updateBalance(BigDecimal balance) {
        this.accountBalance = balance;
    }

    public void updateMain(boolean isMain) {
        this.isMain = isMain;
    }
}
