package com.poco.core.card.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.card.api.response.CardResponse;
import com.poco.core.card.api.response.CardTransactionResponse;
import com.poco.core.card.domain.repository.CardRepository;
import com.poco.core.card.domain.repository.CardTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final CardTransactionRepository cardTransactionRepository;
    private final AuthQueryFacade authQueryFacade;

    @Transactional(readOnly = true)
    public List<CardResponse> getCards(Long userId) {
        Long bankUserId = authQueryFacade.getUserById(userId).getBankUserId();
        if (bankUserId == null) {
            return List.of();
        }
        return cardRepository.findAllByBankUserId(bankUserId).stream()
                .map(CardResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CardTransactionResponse> getTransactions(Long cardId) {
        return cardTransactionRepository.findAllByCardIdOrderByTransactionDateDescTransactionTimeDesc(cardId).stream()
                .map(CardTransactionResponse::from)
                .collect(Collectors.toList());
    }
}
