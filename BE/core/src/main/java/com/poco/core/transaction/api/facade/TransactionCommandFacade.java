package com.poco.core.transaction.api.facade;

public interface TransactionCommandFacade {
    void saveTransaction(TransactionSyncDto dto);
    boolean existsByFinTransactionId(Long finTransactionId);
    boolean existsByTransactionUniqueNo(String transactionUniqueNo);
}
