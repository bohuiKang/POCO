package com.poco.core.card.application.service;

import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.card.api.response.CardResponse;
import com.poco.core.card.api.response.CardTransactionResponse;
import com.poco.core.card.domain.model.Card;
import com.poco.core.card.domain.repository.CardRepository;
import com.poco.core.category.domain.model.MainCategory;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CardService {

    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final MainCategoryRepository mainCategoryRepository;
    private final AuthQueryFacade authQueryFacade;

    @Transactional(readOnly = true)
    public PaginationResponse<CardResponse> getCards(Long userId, Pageable pageable) {
        Long bankUserId = authQueryFacade.getUserById(userId).getBankUserId();
        if (bankUserId == null) {
            return PaginationResponse.of(List.of(), pageable, 0);
        }
        List<Card> cards = cardRepository.findAllByBankUserId(bankUserId);
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), cards.size());
        
        List<CardResponse> items = cards.subList(Math.max(0, Math.min(start, cards.size())), end).stream()
                .map(CardResponse::from)
                .collect(Collectors.toList());
        
        return PaginationResponse.of(items, pageable, cards.size());
    }

    @Transactional(readOnly = true)
    public CardResponse getCard(Long cardId) {
        return cardRepository.findByFinCardId(cardId) // Assuming finCardId is what we use as ID in this context, or add findById
                .map(CardResponse::from)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public PaginationResponse<CardTransactionResponse> getTransactions(Long cardId, Pageable pageable) {
        List<Transaction> allTransactions = transactionRepository.findAllByCardIdOrderByTransactionAtDesc(cardId);
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), allTransactions.size());
        
        List<CardTransactionResponse> items = allTransactions.subList(Math.max(0, Math.min(start, allTransactions.size())), end).stream()
                .map(tx -> {
                    String mainName = tx.getMainCategoryId() != null ? 
                            mainCategoryRepository.findById(tx.getMainCategoryId()).map(MainCategory::getCategoryName).orElse("-") : "-";
                    return CardTransactionResponse.from(tx, mainName);
                })
                .collect(Collectors.toList());
        
        return PaginationResponse.of(items, pageable, allTransactions.size());
    }

    public List<CardResponse> getCards(Long userId) {
        Long bankUserId = authQueryFacade.getUserById(userId).getBankUserId();
        if (bankUserId == null) {
            return List.of();
        }
        return cardRepository.findAllByBankUserId(bankUserId).stream()
                .map(CardResponse::from)
                .collect(Collectors.toList());
    }
}
