package com.poco.core.card.api.response;

import com.poco.core.card.domain.model.CardTransaction;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Builder
public class CardTransactionResponse {
    private Long cardTransactionId;
    private Long cardId;
    private String transactionUniqueNo;
    private String categoryName;
    private String merchantName;
    private LocalDate transactionDate;
    private LocalTime transactionTime;
    private BigDecimal transactionBalance;
    private String cardStatus;

    public static CardTransactionResponse from(CardTransaction tx) {
        return CardTransactionResponse.builder()
                .cardTransactionId(tx.getCardTransactionId())
                .cardId(tx.getCardId())
                .transactionUniqueNo(tx.getTransactionUniqueNo())
                .categoryName(tx.getCategoryName())
                .merchantName(tx.getMerchantName())
                .transactionDate(tx.getTransactionDate())
                .transactionTime(tx.getTransactionTime())
                .transactionBalance(tx.getTransactionBalance())
                .cardStatus(tx.getCardStatus())
                .build();
    }
}
