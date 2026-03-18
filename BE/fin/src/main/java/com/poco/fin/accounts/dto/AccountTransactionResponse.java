package com.poco.fin.accounts.dto;

import com.poco.fin.accounts.domain.AccountTransaction;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

public record AccountTransactionResponse(
        Long accountTransactionId,
        Long accountId,
        String transactionUniqueNo,
        LocalDate transactionDate,
        LocalTime transactionTime,
        String transactionType,
        String transactionTypeName,
        String transactionAccountNo,
        BigDecimal transactionBalance,
        BigDecimal transactionAfterBalance,
        String transactionSummary,
        String transactionMemo,
        OffsetDateTime createdAt
) {
    public static AccountTransactionResponse from(AccountTransaction t) {
        return new AccountTransactionResponse(
                t.getAccountTransactionId(), t.getAccountId(),
                t.getTransactionUniqueNo(), t.getTransactionDate(), t.getTransactionTime(),
                t.getTransactionType(), t.getTransactionTypeName(), t.getTransactionAccountNo(),
                t.getTransactionBalance(), t.getTransactionAfterBalance(),
                t.getTransactionSummary(), t.getTransactionMemo(), t.getCreatedAt()
        );
    }
}
