package com.poco.core.card.api.facade;

import java.util.Set;

public interface CardCommandFacade {
    Long upsertCard(CardSyncDto dto);
    void saveCardTransaction(CardTransactionSyncDto dto);
    void saveAllCardTransactions(java.util.List<CardTransactionSyncDto> dtos, Long userId);
    boolean existsByFinCardTransactionId(Long finCardTransactionId);
    /** N+1 제거: 카드별 기존 finCardTransactionId 배치 조회 */
    Set<Long> findAllFinCardTransactionIdsByCardId(Long cardId);
    /** 카드에 연결된 계좌 내부 ID 조회 (없으면 null) */
    Long findLinkedAccountId(Long internalCardId);
}
