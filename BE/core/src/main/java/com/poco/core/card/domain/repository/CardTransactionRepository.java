package com.poco.core.card.domain.repository;

import com.poco.core.card.domain.model.CardTransaction;

import java.util.Optional;

public interface CardTransactionRepository {
    CardTransaction save(CardTransaction cardTransaction);
    Optional<CardTransaction> findByFinCardTransactionId(Long finCardTransactionId);
    boolean existsByFinCardTransactionId(Long finCardTransactionId);
    java.util.List<CardTransaction> findAllByCardIdOrderByTransactionDateDescTransactionTimeDesc(Long cardId);
}
