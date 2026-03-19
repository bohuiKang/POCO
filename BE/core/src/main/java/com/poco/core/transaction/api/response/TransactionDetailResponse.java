package com.poco.core.transaction.api.response;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@Builder
public class TransactionDetailResponse {
    private Long transactionId;
    private LocalDateTime transactionAt;
    private BigDecimal transactionAmount;
    private String transactionKind;
    private String merchantName;
    private String transactionSummary;
    private String transactionMemo;
    private BigDecimal transactionAfterBalance;
    private Long mainCategoryId;
    private String mainCategoryName;
    private Long subCategoryId;
    private String subCategoryName;
    private boolean isReflectedInSpending;
}
