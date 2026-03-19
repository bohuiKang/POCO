package com.poco.core.transaction.api.facade;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Builder
public class TransactionSyncDto {
    private Long bankUserId;
    private Long accountId;
    private Long finTransactionId;
    private String transactionUniqueNo;
    private LocalDate transactionDate;
    private LocalTime transactionTime;
    private String transactionType;
    private String transactionTypeName;
    private String transactionAccountNo;
    private BigDecimal transactionBalance;
    private BigDecimal transactionAfterBalance;
    private String transactionSummary;
    private String transactionMemo;
}
