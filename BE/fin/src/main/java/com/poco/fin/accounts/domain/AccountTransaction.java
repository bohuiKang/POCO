package com.poco.fin.accounts.domain;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Entity
@Table(name = "account_transactions", schema = "bank_ledger")
public class AccountTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_transaction_id")
    private Long accountTransactionId;

    @Column(name = "account_id", nullable = false)
    private Long accountId;

    @Column(name = "transaction_unique_no", nullable = false, length = 100)
    private String transactionUniqueNo;

    @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    @Column(name = "transaction_time", nullable = false)
    private LocalTime transactionTime;

    @Column(name = "transaction_type", nullable = false, length = 30)
    private String transactionType;

    @Column(name = "transaction_type_name", nullable = false, length = 100)
    private String transactionTypeName;

    @Column(name = "transaction_account_no", length = 50)
    private String transactionAccountNo;

    @Column(name = "transaction_balance", nullable = false, precision = 15, scale = 2)
    private BigDecimal transactionBalance;

    @Column(name = "transaction_after_balance", nullable = false, precision = 15, scale = 2)
    private BigDecimal transactionAfterBalance;

    @Column(name = "transaction_summary", length = 255)
    private String transactionSummary;

    @Column(name = "transaction_memo", length = 255)
    private String transactionMemo;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Builder
    private AccountTransaction(Long accountId, String transactionUniqueNo,
                               LocalDate transactionDate, LocalTime transactionTime,
                               String transactionType, String transactionTypeName,
                               String transactionAccountNo, BigDecimal transactionBalance,
                               BigDecimal transactionAfterBalance, String transactionSummary,
                               String transactionMemo) {
        this.accountId = accountId;
        this.transactionUniqueNo = transactionUniqueNo;
        this.transactionDate = transactionDate;
        this.transactionTime = transactionTime;
        this.transactionType = transactionType;
        this.transactionTypeName = transactionTypeName;
        this.transactionAccountNo = transactionAccountNo;
        this.transactionBalance = transactionBalance;
        this.transactionAfterBalance = transactionAfterBalance;
        this.transactionSummary = transactionSummary;
        this.transactionMemo = transactionMemo;
    }
}
