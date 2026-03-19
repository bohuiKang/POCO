package com.poco.core.card.api.response;

import com.poco.core.card.domain.model.CardTransaction;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class CardTransactionResponse {
    private Long transactionId;
    private Long cardId;
    private LocalDateTime transactionAt;
    private BigDecimal transactionAmount;
    private String merchantName;
    private String mainCategoryName;

    public static CardTransactionResponse from(CardTransaction tx) {
        return CardTransactionResponse.builder()
                .transactionId(tx.getCardTransactionId())
                .cardId(tx.getCardId())
                .transactionAt(LocalDateTime.of(tx.getTransactionDate(), tx.getTransactionTime()))
                .transactionAmount(tx.getTransactionBalance()) // Assuming transactionBalance is the amount in this context? Wait, checking CardTransaction model.
                .merchantName(tx.getMerchantName())
                .mainCategoryName(tx.getCategoryName())
                .build();
    }
}
