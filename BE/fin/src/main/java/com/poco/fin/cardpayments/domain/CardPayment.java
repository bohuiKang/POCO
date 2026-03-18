package com.poco.fin.cardpayments.domain;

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
@Table(name = "card_payments", schema = "bank_ledger")
public class CardPayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_payment_id")
    private Long cardPaymentId;

    @Column(name = "card_transaction_id", nullable = false)
    private Long cardTransactionId;

    @Column(name = "cancellation_tx_id")
    private Long cancellationTxId;

    @Column(nullable = false, length = 30)
    private String status;   // APPROVED / CANCELLED

    @Column(name = "cancelled_at")
    private OffsetDateTime cancelledAt;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Builder
    private CardPayment(Long cardTransactionId) {
        this.cardTransactionId = cardTransactionId;
        this.status = "APPROVED";
    }

    public boolean isCancelled() {
        return "CANCELLED".equals(this.status);
    }

    public void cancel(Long cancellationTxId) {
        this.status = "CANCELLED";
        this.cancellationTxId = cancellationTxId;
        this.cancelledAt = OffsetDateTime.now();
    }
}
