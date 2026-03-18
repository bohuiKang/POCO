package com.poco.fin.cards.repository;

import com.poco.fin.cards.domain.CardTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface CardTransactionRepository extends JpaRepository<CardTransaction, Long> {

    Page<CardTransaction> findByCardIdAndTransactionDateBetweenOrderByTransactionDateDescTransactionTimeDesc(
            Long cardId, LocalDate from, LocalDate to, Pageable pageable);
}
