package com.poco.core.transaction.api.facade;

import java.util.Set;

public interface TransactionCommandFacade {
    void saveTransaction(TransactionSyncDto dto);
    void saveAllTransactions(java.util.List<TransactionSyncDto> dtos, Long userId);
    boolean existsByFinTransactionId(Long finTransactionId);
    boolean existsByTransactionUniqueNo(String transactionUniqueNo);
    Set<Long> findAllFinTransactionIdsByAccountId(Long accountId);
    /** sync 완료 후 CHECK_CARD와 중복되는 WITHDRAWAL_TRANSFER 일괄 삭제 */
    int deduplicateWithdrawalTransfers();
}

