package com.poco.core.card.domain.repository;

import com.poco.core.card.domain.model.CardTransaction;

import java.util.Optional;
import java.util.Set;

public interface CardTransactionRepository {
    CardTransaction save(CardTransaction cardTransaction);
    <S extends CardTransaction> java.util.List<S> saveAll(Iterable<S> cardTransactions);
    Optional<CardTransaction> findByFinCardTransactionId(Long finCardTransactionId);
    boolean existsByFinCardTransactionId(Long finCardTransactionId);
    java.util.List<CardTransaction> findAllByCardIdOrderByTransactionDateDescTransactionTimeDesc(Long cardId);
    /** N+1 제거: 카드별 기존 finCardTransactionId를 한 번에 조회 */
    Set<Long> findAllFinCardTransactionIdsByCardId(Long cardId);
}
