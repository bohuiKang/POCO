package com.poco.core.transaction.domain.repository;

import com.poco.core.transaction.domain.model.Transaction;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository {
    Optional<Transaction> findById(Long transactionId);
    List<Transaction> findAllByUserId(Long userId);
    List<Transaction> findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(Long userId, java.time.LocalDateTime start, java.time.LocalDateTime end);
    List<Transaction> findAllByAccountId(Long accountId);
    List<Transaction> findAllByCardIdOrderByTransactionAtDesc(Long cardId);
    boolean existsByFinTransactionId(Long finTransactionId);
    boolean existsByTransactionUniqueNo(String transactionUniqueNo);
    Transaction save(Transaction transaction);
    Transaction saveAndFlush(Transaction transaction);
}
