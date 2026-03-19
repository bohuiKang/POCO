package com.poco.core.card.infrastructure.persistence;

import com.poco.core.card.domain.model.Card;
import com.poco.core.card.domain.repository.CardRepository;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface JpaCardRepository extends JpaRepository<Card, Long>, CardRepository {
    @Override
    Optional<Card> findByFinCardId(Long finCardId);
    
    @Override
    List<Card> findAllByBankUserId(Long bankUserId);
}
