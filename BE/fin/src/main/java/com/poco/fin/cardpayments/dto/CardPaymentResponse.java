package com.poco.fin.cardpayments.dto;

import com.poco.fin.cardpayments.domain.CardPayment;
import com.poco.fin.cards.dto.CardTransactionResponse;

import java.time.OffsetDateTime;

public record CardPaymentResponse(
        Long cardPaymentId,
        Long cardTransactionId,
        Long cancellationTxId,
        String status,
        CardTransactionResponse transaction,
        OffsetDateTime cancelledAt,
        OffsetDateTime createdAt
) {
    public static CardPaymentResponse of(CardPayment payment, CardTransactionResponse tx) {
        return new CardPaymentResponse(
                payment.getCardPaymentId(),
                payment.getCardTransactionId(),
                payment.getCancellationTxId(),
                payment.getStatus(),
                tx,
                payment.getCancelledAt(),
                payment.getCreatedAt()
        );
    }
}
