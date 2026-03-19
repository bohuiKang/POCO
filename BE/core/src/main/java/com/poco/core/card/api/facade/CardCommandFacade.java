package com.poco.core.card.api.facade;

public interface CardCommandFacade {
    Long upsertCard(CardSyncDto dto);
    void saveCardTransaction(CardTransactionSyncDto dto);
    boolean existsByFinCardTransactionId(Long finCardTransactionId);
}
