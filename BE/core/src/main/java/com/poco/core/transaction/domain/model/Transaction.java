package com.poco.core.transaction.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions", schema = "poco_core")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@EntityListeners(AuditingEntityListener.class)
public class Transaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaction_id")
    private Long transactionId;

    @Column(name = "fin_transaction_id", unique = true)
    private Long finTransactionId;

    @Column(name = "transaction_unique_no", unique = true, length = 100)
    private String transactionUniqueNo;

    @Column(nullable = false)
    private Long userId;

    private Long accountId;

    private Long cardId;

    @Column(nullable = false)
    private LocalDateTime transactionAt;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal transactionAmount;

    @Column(nullable = false, length = 30)
    private String transactionKind; // CHECK_CARD, ACCOUNT_TRANSFER, ACCOUNT_WITHDRAWAL, ACCOUNT_DEPOSIT

    @Column(length = 150)
    private String merchantName;

    @Column(length = 255)
    private String transactionSummary;

    @Column(length = 255)
    private String transactionMemo;

    @Column(precision = 15, scale = 2)
    private BigDecimal transactionAfterBalance;

    private Long mainCategoryId;

    private Long subCategoryId;

    @Column(nullable = false)
    @Builder.Default
    private boolean isReflectedInSpending = true;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String eventStatus = "NORMAL"; // NORMAL, CANCELED

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public void updateCategory(Long mainCategoryId, Long subCategoryId) {
        this.mainCategoryId = mainCategoryId;
        this.subCategoryId = subCategoryId;
    }

    public void toggleReflection() {
        this.isReflectedInSpending = !this.isReflectedInSpending;
    }
}
