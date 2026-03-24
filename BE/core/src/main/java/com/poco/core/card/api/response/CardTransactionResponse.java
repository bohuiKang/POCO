package com.poco.core.card.api.response;

import com.poco.core.transaction.domain.model.Transaction;
import lombok.Builder;
import lombok.Getter;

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

    public static CardTransactionResponse from(Transaction tx, String mainCategoryName) {
        return CardTransactionResponse.builder()
                .transactionId(tx.getTransactionId())
                .cardId(tx.getCardId())
                .transactionAt(tx.getTransactionAt())
                .transactionAmount(tx.getTransactionAmount())
                .merchantName(tx.getMerchantName())
                .mainCategoryName(mainCategoryName)
                .build();
    }
}
