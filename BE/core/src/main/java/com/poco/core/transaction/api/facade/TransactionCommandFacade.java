package com.poco.core.transaction.api.facade;

import java.util.Set;

public interface TransactionCommandFacade {
    void saveTransaction(TransactionSyncDto dto);
    void saveAllTransactions(java.util.List<TransactionSyncDto> dtos, Long userId);
    boolean existsByFinTransactionId(Long finTransactionId);
    boolean existsByTransactionUniqueNo(String transactionUniqueNo);
    Set<Long> findAllFinTransactionIdsByAccountId(Long accountId);
}

