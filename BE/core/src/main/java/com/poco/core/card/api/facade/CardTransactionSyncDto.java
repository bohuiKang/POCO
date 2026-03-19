package com.poco.core.card.api.facade;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Builder
public class CardTransactionSyncDto {
    private Long bankUserId;
    private Long cardId;
    private Long finCardTransactionId;
    private String transactionUniqueNo;
    private Long categoryId;
    private String categoryName;
    private Long merchantId;
    private String merchantName;
    private LocalDate transactionDate;
    private LocalTime transactionTime;
    private BigDecimal transactionBalance;
    private String cardStatus;
}
