package com.poco.core.transaction.infrastructure.persistence;

import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JpaTransactionRepository extends JpaRepository<Transaction, Long>, TransactionRepository {
    List<Transaction> findAllByUserIdOrderByTransactionAtDesc(Long userId);
    List<Transaction> findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(Long userId, java.time.LocalDateTime start, java.time.LocalDateTime end);
    List<Transaction> findAllByAccountIdOrderByTransactionAtDesc(Long accountId);
    List<Transaction> findAllByCardIdOrderByTransactionAtDesc(Long cardId);
}
