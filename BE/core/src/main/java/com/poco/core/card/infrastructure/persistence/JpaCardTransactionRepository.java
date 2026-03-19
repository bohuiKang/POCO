package com.poco.core.card.infrastructure.persistence;

import com.poco.core.card.domain.model.CardTransaction;
import com.poco.core.card.domain.repository.CardTransactionRepository;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JpaCardTransactionRepository extends JpaRepository<CardTransaction, Long>, CardTransactionRepository {
    @Override
    Optional<CardTransaction> findByFinCardTransactionId(Long finCardTransactionId);
    
    @Override
    boolean existsByFinCardTransactionId(Long finCardTransactionId);

    @Override
    List<CardTransaction> findAllByCardIdOrderByTransactionDateDescTransactionTimeDesc(Long cardId);
}
