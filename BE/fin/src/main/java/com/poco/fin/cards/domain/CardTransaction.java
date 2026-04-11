package com.poco.fin.cards.domain;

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
@Table(name = "card_transactions", schema = "bank_ledger")
public class CardTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_transaction_id")
    private Long cardTransactionId;

    @Column(name = "card_id", nullable = false)
    private Long cardId;

    @Column(name = "transaction_unique_no", nullable = false, length = 100)
    private String transactionUniqueNo;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "category_name", length = 100)
    private String categoryName;

    @Column(name = "merchant_id")
    private Long merchantId;

    @Column(name = "merchant_name", length = 150)
    private String merchantName;

    @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    @Column(name = "transaction_time", nullable = false)
    private LocalTime transactionTime;

    @Column(name = "transaction_balance", nullable = false, precision = 15, scale = 2)
    private BigDecimal transactionBalance;

    @Column(name = "card_status", nullable = false, length = 30)
    private String cardStatus;  // APPROVED / CANCELLED

    @Column(name = "bill_statements_yn")
    private Boolean billStatementsYn;

    @Column(name = "bill_statements_status", length = 30)
    private String billStatementsStatus;  // UNBILLED / BILLED

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Builder
    private CardTransaction(Long cardId, String transactionUniqueNo,
                            Long categoryId, String categoryName,
                            Long merchantId, String merchantName,
                            LocalDate transactionDate, LocalTime transactionTime,
                            BigDecimal transactionBalance, String cardStatus) {
        this.cardId = cardId;
        this.transactionUniqueNo = transactionUniqueNo;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.merchantId = merchantId;
        this.merchantName = merchantName;
        this.transactionDate = transactionDate;
        this.transactionTime = transactionTime;
        this.transactionBalance = transactionBalance;
        this.cardStatus = cardStatus != null ? cardStatus : "APPROVED";
        this.billStatementsYn = false;
        this.billStatementsStatus = "UNBILLED";
    }

    public void cancel() {
        this.cardStatus = "CANCELLED";
    }

    public boolean isBillingCompleted() {
        return "BILLED".equals(this.billStatementsStatus);
    }
}
