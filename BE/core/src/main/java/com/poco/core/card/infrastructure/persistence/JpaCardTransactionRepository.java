package com.poco.core.card.infrastructure.persistence;

import com.poco.core.card.domain.model.CardTransaction;
import com.poco.core.card.domain.repository.CardTransactionRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface JpaCardTransactionRepository extends JpaRepository<CardTransaction, Long>, CardTransactionRepository {
    @Override
    Optional<CardTransaction> findByFinCardTransactionId(Long finCardTransactionId);

    @Override
    boolean existsByFinCardTransactionId(Long finCardTransactionId);

    @Override
    List<CardTransaction> findAllByCardIdOrderByTransactionDateDescTransactionTimeDesc(Long cardId);

    /** N+1 제거: 카드별 finCardTransactionId Set 배치 조회 */
    @Query("SELECT ct.finCardTransactionId FROM CardTransaction ct WHERE ct.cardId = :cardId AND ct.finCardTransactionId IS NOT NULL")
    Set<Long> findAllFinCardTransactionIdsByCardId(@Param("cardId") Long cardId);
}

