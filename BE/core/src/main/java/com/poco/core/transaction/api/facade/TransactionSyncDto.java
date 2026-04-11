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
    // 카드 결제 내역을 transactions 테이블에 직접 저장할 때 사용
    private String merchantName;
    private Long mainCategoryId;
    private Long subCategoryId;
    private boolean isCheckCardPayment; // true이면 카드내역으로 분류, 출금이체 중복 제거 대상
}
