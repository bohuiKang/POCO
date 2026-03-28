package com.poco.core.card.domain.repository;

import com.poco.core.card.domain.model.Card;

import java.util.List;
import java.util.Optional;

public interface CardRepository {
    Card save(Card card);
    Optional<Card> findByFinCardId(Long finCardId);
    Optional<Card> findByCardId(Long cardId);
    List<Card> findAllByBankUserId(Long bankUserId);
}
