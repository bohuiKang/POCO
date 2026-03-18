package com.poco.core.card.api.facade;

import com.poco.core.card.domain.model.Card;
import com.poco.core.card.domain.model.CardTransaction;
import com.poco.core.card.domain.repository.CardRepository;
import com.poco.core.card.domain.repository.CardTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class CardCommandFacadeImpl implements CardCommandFacade {

    private final CardRepository cardRepository;
    private final CardTransactionRepository cardTransactionRepository;

    @Override
    @Transactional
    public Long upsertCard(CardSyncDto dto) {
        Card card = cardRepository.findByFinCardId(dto.getFinCardId())
                .orElseGet(() -> Card.builder()
                        .bankUserId(dto.getBankUserId())
                        .finCardId(dto.getFinCardId())
                        .linkedAccountId(dto.getLinkedAccountId())
                        .cardNo(dto.getCardNo())
                        .cardExpiryDate(dto.getCardExpiryDate())
                        .status(dto.getStatus())
                        .build());
        return cardRepository.save(card).getCardId();
    }

    @Override
    @Transactional
    public void saveCardTransaction(CardTransactionSyncDto dto) {
        CardTransaction tx = CardTransaction.builder()
                .cardId(dto.getCardId())
                .finCardTransactionId(dto.getFinCardTransactionId())
                .transactionUniqueNo(dto.getTransactionUniqueNo())
                .categoryId(dto.getCategoryId())
                .categoryName(dto.getCategoryName())
                .merchantId(dto.getMerchantId())
                .merchantName(dto.getMerchantName())
                .transactionDate(dto.getTransactionDate())
                .transactionTime(dto.getTransactionTime())
                .transactionBalance(dto.getTransactionBalance())
                .cardStatus(dto.getCardStatus())
                .build();
        cardTransactionRepository.save(tx);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByFinCardTransactionId(Long finCardTransactionId) {
        return cardTransactionRepository.existsByFinCardTransactionId(finCardTransactionId);
    }
}
