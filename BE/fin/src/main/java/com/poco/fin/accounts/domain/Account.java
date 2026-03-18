package com.poco.fin.accounts.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Entity
@Table(name = "accounts", schema = "bank_ledger")
public class Account {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_id")
    private Long accountId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "bank_code", nullable = false, length = 20)
    private String bankCode;

    @Column(name = "bank_name", nullable = false, length = 100)
    private String bankName;

    @Column(name = "account_no", nullable = false, unique = true, length = 50)
    private String accountNo;

    @Column(name = "account_name", nullable = false, length = 100)
    private String accountName;

    @Column(name = "account_type_code", nullable = false, length = 30)
    private String accountTypeCode;

    @Column(name = "account_type_name", nullable = false, length = 100)
    private String accountTypeName;

    @Column(name = "account_created_date", nullable = false)
    private LocalDate accountCreatedDate;

    @Column(name = "account_expiry_date")
    private LocalDate accountExpiryDate;

    @Column(name = "daily_transfer_limit", nullable = false, precision = 15, scale = 2)
    private BigDecimal dailyTransferLimit;

    @Column(name = "one_time_transfer_limit", nullable = false, precision = 15, scale = 2)
    private BigDecimal oneTimeTransferLimit;

    @Column(name = "account_balance", nullable = false, precision = 15, scale = 2)
    private BigDecimal accountBalance;

    @Column(name = "last_transaction_date")
    private LocalDate lastTransactionDate;

    @Column(nullable = false, length = 10)
    private String currency;

    @Column(nullable = false, length = 30)
    private String status;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    @Builder
    private Account(Long accountId, Long userId, String bankCode, String bankName, String accountNo,
                    String accountName, String accountTypeCode, String accountTypeName,
                    LocalDate accountCreatedDate, LocalDate accountExpiryDate,
                    BigDecimal dailyTransferLimit, BigDecimal oneTimeTransferLimit,
                    BigDecimal accountBalance, String currency) {
        this.accountId = accountId;
        this.userId = userId;
        this.bankCode = bankCode;
        this.bankName = bankName;
        this.accountNo = accountNo;
        this.accountName = accountName;
        this.accountTypeCode = accountTypeCode;
        this.accountTypeName = accountTypeName;
        this.accountCreatedDate = accountCreatedDate;
        this.accountExpiryDate = accountExpiryDate;
        this.dailyTransferLimit = dailyTransferLimit != null ? dailyTransferLimit : new BigDecimal("5000000.00");
        this.oneTimeTransferLimit = oneTimeTransferLimit != null ? oneTimeTransferLimit : new BigDecimal("1000000.00");
        this.accountBalance = accountBalance != null ? accountBalance : BigDecimal.ZERO;
        this.currency = currency != null ? currency : "KRW";
        this.status = "ACTIVE";
    }

    /** 잔액 변경 - 입금/출금 시 호출 */
    public void changeBalance(BigDecimal delta) {
        this.accountBalance = this.accountBalance.add(delta);
        this.lastTransactionDate = LocalDate.now();
    }
}
