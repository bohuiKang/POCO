package com.poco.core.transaction.domain.repository;

import com.poco.core.transaction.domain.model.Transaction;
import java.util.List;
import java.util.Optional;

public interface TransactionRepository {
    Optional<Transaction> findById(Long transactionId);
    List<Transaction> findAllByUserId(Long userId);
    List<Transaction> findAllByAccountId(Long accountId);
    Transaction save(Transaction transaction);
}
