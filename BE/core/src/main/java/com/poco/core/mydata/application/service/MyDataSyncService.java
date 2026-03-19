package com.poco.core.mydata.application.service;

import com.poco.core.account.api.facade.AccountCommandFacade;
import com.poco.core.account.api.facade.AccountSyncDto;
import com.poco.core.mydata.infrastructure.client.FinAccountClient;
import com.poco.core.card.api.facade.CardCommandFacade;
import com.poco.core.card.api.facade.CardSyncDto;
import com.poco.core.card.api.facade.CardTransactionSyncDto;
import com.poco.core.mydata.infrastructure.client.FinCardClient;
import com.poco.core.transaction.api.facade.TransactionCommandFacade;
import com.poco.core.transaction.api.facade.TransactionSyncDto;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class MyDataSyncService {

    private final FinAccountClient finAccountClient;
    private final FinCardClient finCardClient;
    private final AccountCommandFacade accountCommandFacade;
    private final TransactionCommandFacade transactionCommandFacade;
    private final CardCommandFacade cardCommandFacade;

    @Transactional
    public void syncAll(Long bankUserId) {
        log.info("Starting full sync for bankUserId: {}", bankUserId);
        syncAccounts(bankUserId);
        syncCards(bankUserId);
        log.info("Full sync completed for bankUserId: {}", bankUserId);
    }

    @Transactional
    public void syncAccounts(Long bankUserId) {
        List<Map<String, Object>> finAccounts = finAccountClient.getAccountsByUserId(bankUserId);
        for (Map<String, Object> finAcc : finAccounts) {
            Long finAccountId = ((Number) finAcc.get("accountId")).longValue();
            
            AccountSyncDto accountDto = AccountSyncDto.builder()
                    .bankUserId(bankUserId)
                    .finAccountId(finAccountId)
                    .bankCode((String) finAcc.get("bankCode"))
                    .bankName((String) finAcc.get("bankName"))
                    .accountNo((String) finAcc.get("accountNo"))
                    .accountName((String) finAcc.get("accountName"))
                    .accountTypeCode((String) finAcc.get("accountTypeCode"))
                    .accountTypeName((String) finAcc.get("accountTypeName"))
                    .currency((String) finAcc.get("currency"))
                    .accountBalance(new BigDecimal(finAcc.get("accountBalance").toString()))
                    .build();

            Long internalAccountId = accountCommandFacade.upsertAccount(accountDto);
            syncAccountTransactions(internalAccountId, finAccountId, bankUserId);
        }
    }

    private void syncAccountTransactions(Long internalAccountId, Long finAccountId, Long bankUserId) {
        List<Map<String, Object>> finTransactions = finAccountClient.getTransactions(finAccountId, null, null);
        for (Map<String, Object> finTx : finTransactions) {
            Long finTxId = ((Number) finTx.get("accountTransactionId")).longValue();
            if (transactionCommandFacade.existsByFinTransactionId(finTxId)) {
                continue;
            }

            TransactionSyncDto txDto = TransactionSyncDto.builder()
                    .accountId(internalAccountId)
                    .finTransactionId(finTxId)
                    .transactionUniqueNo((String) finTx.get("transactionUniqueNo"))
                    .transactionDate(LocalDate.parse((String) finTx.get("transactionDate")))
                    .transactionTime(LocalTime.parse((String) finTx.get("transactionTime")))
                    .transactionType((String) finTx.get("transactionType"))
                    .transactionTypeName((String) finTx.get("transactionTypeName"))
                    .transactionAccountNo((String) finTx.get("transactionAccountNo"))
                    .bankUserId(bankUserId) // bankUserId 추가
                    .transactionBalance(new BigDecimal(finTx.get("transactionBalance").toString()))
                    .transactionAfterBalance(new BigDecimal(finTx.get("transactionAfterBalance").toString()))
                    .transactionSummary((String) finTx.get("transactionSummary"))
                    .transactionMemo((String) finTx.get("transactionMemo"))
                    .build();
            transactionCommandFacade.saveTransaction(txDto);
        }
    }

    @Transactional
    public void syncCards(Long bankUserId) {
        List<Map<String, Object>> finCards = finCardClient.getCardsByUserId(bankUserId);
        for (Map<String, Object> finCard : finCards) {
            Long finCardId = ((Number) finCard.get("cardId")).longValue();
            
            CardSyncDto cardDto = CardSyncDto.builder()
                    .bankUserId(bankUserId)
                    .finCardId(finCardId)
                    .linkedAccountId(((Number) finCard.get("linkedAccountId")).longValue())
                    .cardNo((String) finCard.get("cardNo"))
                    .cardExpiryDate(LocalDate.parse((String) finCard.get("cardExpiryDate")))
                    .status((String) finCard.get("status"))
                    .build();

            Long internalCardId = cardCommandFacade.upsertCard(cardDto);
            syncCardTransactions(internalCardId, finCardId, bankUserId);
        }
    }

    private void syncCardTransactions(Long internalCardId, Long finCardId, Long bankUserId) {
        List<Map<String, Object>> finTxList = finCardClient.getTransactions(finCardId, null, null);
        for (Map<String, Object> finTx : finTxList) {
            Long finTxId = ((Number) finTx.get("cardTransactionId")).longValue();
            if (cardCommandFacade.existsByFinCardTransactionId(finTxId)) {
                continue;
            }

            CardTransactionSyncDto txDto = CardTransactionSyncDto.builder()
                    .cardId(internalCardId)
                    .finCardTransactionId(finTxId)
                    .transactionUniqueNo((String) finTx.get("transactionUniqueNo"))
                    .categoryId(finTx.get("categoryId") != null ? ((Number) finTx.get("categoryId")).longValue() : null)
                    .categoryName((String) finTx.get("categoryName"))
                    .merchantId(finTx.get("merchantId") != null ? ((Number) finTx.get("merchantId")).longValue() : null)
                    .merchantName((String) finTx.get("merchantName"))
                    .bankUserId(bankUserId) // bankUserId 추가
                    .transactionDate(LocalDate.parse((String) finTx.get("transactionDate")))
                    .transactionTime(LocalTime.parse((String) finTx.get("transactionTime")))
                    .transactionBalance(new BigDecimal(finTx.get("transactionBalance").toString()))
                    .cardStatus((String) finTx.get("cardStatus"))
                    .build();
            cardCommandFacade.saveCardTransaction(txDto);
        }
    }
}
