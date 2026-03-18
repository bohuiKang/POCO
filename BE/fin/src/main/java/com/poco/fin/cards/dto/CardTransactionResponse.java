package com.poco.fin.cards.dto;

import com.poco.fin.cards.domain.CardTransaction;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

public record CardTransactionResponse(
        Long cardTransactionId,
        Long cardId,
        String transactionUniqueNo,
        Long categoryId,
        String categoryName,
        Long merchantId,
        String merchantName,
        LocalDate transactionDate,
        LocalTime transactionTime,
        BigDecimal transactionBalance,
        String cardStatus,
        Boolean billStatementsYn,
        String billStatementsStatus,
        OffsetDateTime createdAt
) {
    public static CardTransactionResponse from(CardTransaction t) {
        return new CardTransactionResponse(
                t.getCardTransactionId(), t.getCardId(), t.getTransactionUniqueNo(),
                t.getCategoryId(), t.getCategoryName(), t.getMerchantId(), t.getMerchantName(),
                t.getTransactionDate(), t.getTransactionTime(), t.getTransactionBalance(),
                t.getCardStatus(), t.getBillStatementsYn(), t.getBillStatementsStatus(),
                t.getCreatedAt()
        );
    }
}
