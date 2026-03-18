package com.poco.fin.cards.service;

import com.poco.fin.cards.domain.Card;
import com.poco.fin.cards.domain.CardTransaction;
import com.poco.fin.cards.dto.CardResponse;
import com.poco.fin.cards.dto.CardTransactionResponse;
import com.poco.fin.cards.dto.CreateCardRequest;
import com.poco.fin.cards.repository.CardRepository;
import com.poco.fin.cards.repository.CardTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.response.PageResponse;
import com.poco.fin.global.util.CardNoGenerator;
import com.poco.fin.global.util.CvcGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@RequiredArgsConstructor
@Service
public class CardService {

    private final CardRepository cardRepository;
    private final CardTransactionRepository cardTransactionRepository;
    private final CardNoGenerator cardNoGenerator;
    private final CvcGenerator cvcGenerator;

    @Transactional(readOnly = true)
    public PageResponse<CardResponse> listCards(Long userId, int page, int size) {
        return PageResponse.from(
                cardRepository.findByUserId(userId, PageRequest.of(page, size))
                        .map(CardResponse::from)
        );
    }

    @Transactional(readOnly = true)
    public CardResponse getCard(Long cardId) {
        return cardRepository.findById(cardId)
                .map(CardResponse::from)
                .orElseThrow(() -> new FinException(ErrorCode.CARD_NOT_FOUND));
    }

    @Transactional
    public CardResponse createCard(CreateCardRequest request) {
        String rawCvc = cvcGenerator.generate();
        String cardNo = cardNoGenerator.generate();

        // CVC는 SHA-256 해시 저장 (간단하게 Base64로 대체, 실제 운영엔 bcrypt 추천)
        String cvcHash = Integer.toHexString(rawCvc.hashCode());

        Card card = Card.builder()
                .userId(request.userId())
                .linkedAccountId(request.linkedAccountId())
                .cardProductId(request.cardProductId())
                .cardNo(cardNo)
                .cvcHash(cvcHash)
                .cardExpiryDate(LocalDate.now().plusYears(5))
                .build();

        Card saved = cardRepository.save(card);
        return CardResponse.fromWithCvc(saved, rawCvc);
    }

    @Transactional(readOnly = true)
    public PageResponse<CardTransactionResponse> listTransactions(
            Long cardId, LocalDate from, LocalDate to, int page, int size) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new FinException(ErrorCode.INVALID_DATE_RANGE);
        }
        LocalDate resolvedFrom = from != null ? from : LocalDate.now().minusMonths(1);
        LocalDate resolvedTo = to != null ? to : LocalDate.now();

        return PageResponse.from(
                cardTransactionRepository
                        .findByCardIdAndTransactionDateBetweenOrderByTransactionDateDescTransactionTimeDesc(
                                cardId, resolvedFrom, resolvedTo, PageRequest.of(page, size))
                        .map(CardTransactionResponse::from)
        );
    }
}
