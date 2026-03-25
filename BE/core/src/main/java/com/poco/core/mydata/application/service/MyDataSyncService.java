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
import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;
import com.poco.core.distribution.application.service.BudgetDistributionService;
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
    private final PocoAccountRepository pocoAccountRepository;
    private final BudgetDistributionService budgetDistributionService;

    public void syncAll(Long bankUserId) {
        syncAll(bankUserId, null);
    }

    public void syncAll(Long bankUserId, Long userId) {
        log.info("Starting full sync for bankUserId: {}, userId: {}", bankUserId, userId);
        syncAccounts(bankUserId, userId);
        syncCards(bankUserId);
        log.info("Full sync completed for bankUserId: {}", bankUserId);

        // 월급 감지 — userId 있을 때만(최초 sync 이후 수동 sync), isFirstSync=false
        if (userId != null) {
            try {
                budgetDistributionService.tryCreateProposal(userId, false);
            } catch (Exception e) {
                log.warn("Budget distribution detection failed: {}", e.getMessage());
            }
        }
    }

    public void syncAccounts(Long bankUserId) {
        syncAccounts(bankUserId, null);
    }

    public void syncAccounts(Long bankUserId, Long userId) {
        List<Map<String, Object>> finAccounts = finAccountClient.getAccountsByUserId(bankUserId);
        if (finAccounts == null) return;

        for (Map<String, Object> finAcc : finAccounts) {
            try {
                Object accountIdObj = finAcc.get("accountId");
                if (accountIdObj == null) continue;
                Long finAccountId = ((Number) accountIdObj).longValue();

                Object balanceObj = finAcc.get("accountBalance");
                BigDecimal balance = (balanceObj != null) ? new BigDecimal(balanceObj.toString()) : BigDecimal.ZERO;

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
                        .accountBalance(balance)
                        .build();

                Long internalAccountId = accountCommandFacade.upsertAccount(accountDto);
                syncAccountTransactions(internalAccountId, finAccountId, bankUserId);

                // poco_core.accounts 동기화 (upsert: 없으면 저장, 있으면 잔액/계좌번호 업데이트)
                if (userId != null) {
                    String bankName = (String) finAcc.get("bankName");
                    String accountName = (String) finAcc.get("accountName");
                    String bankCode = (String) finAcc.get("bankCode");
                    String accountNo = (String) finAcc.get("accountNo");
                    Number accountBalanceNum = (Number) finAcc.get("accountBalance");
                    java.math.BigDecimal accountBalance = accountBalanceNum != null 
                            ? new java.math.BigDecimal(accountBalanceNum.toString()) 
                            : java.math.BigDecimal.ZERO;

                    java.util.Optional<PocoAccount> existing = pocoAccountRepository.findByUserIdAndBankName(userId, bankName != null ? bankName : "");
                    if (existing.isPresent()) {
                        // 기존 계좌 → 잔액 및 누락된 계좌번호 업데이트
                        PocoAccount existingAccount = existing.get();
                        existingAccount.updateBalance(accountBalance);
                        existingAccount.updateAccountInfo(accountNo, bankCode);
                        pocoAccountRepository.save(existingAccount);
                        log.info("poco_core.accounts 잔액 및 계좌번호 업데이트 - userId: {}, bank: {}, balance: {}, accountNo: {}", userId, bankName, accountBalance, accountNo);
                    } else {
                        // 신규 계좌 → 저장
                        PocoAccount pocoAccount = PocoAccount.builder()
                                .userId(userId)
                                .bankCode(bankCode)
                                .accountNo(accountNo)
                                .bankName(bankName != null ? bankName : "")
                                .accountName(accountName != null ? accountName : "")
                                .accountBalance(accountBalance)
                                .build();
                        pocoAccountRepository.save(pocoAccount);
                        log.info("poco_core.accounts 신규 저장 - userId: {}, bank: {}, balance: {}", userId, bankName, accountBalance);
                    }
                }
            } catch (Exception e) {
                log.error("Failed to sync account item: {}", finAcc, e);
            }
        }
    }

    private void syncAccountTransactions(Long internalAccountId, Long finAccountId, Long bankUserId) {
        List<Map<String, Object>> finTransactions = finAccountClient.getTransactionsByAccountId(finAccountId, null, null);
        if (finTransactions == null) return;

        for (Map<String, Object> finTx : finTransactions) {
            try {
                Object txIdObj = finTx.get("accountTransactionId");
                if (txIdObj == null) continue;
                Long finTxId = ((Number) txIdObj).longValue();

                if (transactionCommandFacade.existsByFinTransactionId(finTxId)) {
                    continue;
                }

                String txUniqueNo = (String) finTx.get("transactionUniqueNo");
                if (txUniqueNo != null && transactionCommandFacade.existsByTransactionUniqueNo(txUniqueNo)) {
                    continue;
                }

                Object balanceObj = finTx.get("transactionBalance");
                BigDecimal balance = (balanceObj != null) ? new BigDecimal(balanceObj.toString()) : BigDecimal.ZERO;
                
                Object afterBalanceObj = finTx.get("transactionAfterBalance");
                BigDecimal afterBalance = (afterBalanceObj != null) ? new BigDecimal(afterBalanceObj.toString()) : BigDecimal.ZERO;

                String txDateStr = (String) finTx.get("transactionDate");
                String txTimeStr = (String) finTx.get("transactionTime");

                TransactionSyncDto txDto = TransactionSyncDto.builder()
                        .accountId(internalAccountId)
                        .finTransactionId(finTxId)
                        .transactionUniqueNo((String) finTx.get("transactionUniqueNo"))
                        .transactionDate(txDateStr != null ? LocalDate.parse(txDateStr) : LocalDate.now())
                        .transactionTime(txTimeStr != null ? LocalTime.parse(txTimeStr) : LocalTime.now())
                        .transactionType((String) finTx.get("transactionType"))
                        .transactionTypeName((String) finTx.get("transactionTypeName"))
                        .transactionAccountNo((String) finTx.get("transactionAccountNo"))
                        .bankUserId(bankUserId)
                        .transactionBalance(balance)
                        .transactionAfterBalance(afterBalance)
                        .transactionSummary((String) finTx.get("transactionSummary"))
                        .transactionMemo((String) finTx.get("transactionMemo"))
                        .build();
                transactionCommandFacade.saveTransaction(txDto);
            } catch (Exception e) {
                log.error("Failed to sync account transaction item: {}", finTx, e);
            }
        }
    }

    @Transactional
    public void syncCards(Long bankUserId) {
        List<Map<String, Object>> finCards = finCardClient.getCardsByUserId(bankUserId);
        if (finCards == null) return;

        for (Map<String, Object> finCard : finCards) {
            try {
                Object cardIdObj = finCard.get("cardId");
                if (cardIdObj == null) continue;
                Long finCardId = ((Number) cardIdObj).longValue();
                
                Object linkedAccObj = finCard.get("linkedAccountId");
                Long linkedAccountId = (linkedAccObj != null) ? ((Number) linkedAccObj).longValue() : null;

                String expiryDateStr = (String) finCard.get("cardExpiryDate");

                CardSyncDto cardDto = CardSyncDto.builder()
                        .bankUserId(bankUserId)
                        .finCardId(finCardId)
                        .linkedAccountId(linkedAccountId)
                        .cardNo((String) finCard.get("cardNo"))
                        .cardExpiryDate(expiryDateStr != null ? LocalDate.parse(expiryDateStr) : LocalDate.now().plusYears(5))
                        .status((String) finCard.get("status"))
                        .build();

                Long internalCardId = cardCommandFacade.upsertCard(cardDto);
                syncCardTransactions(internalCardId, finCardId, bankUserId);
            } catch (Exception e) {
                log.error("Failed to sync card item: {}", finCard, e);
            }
        }
    }

    private void syncCardTransactions(Long internalCardId, Long finCardId, Long bankUserId) {
        List<Map<String, Object>> finTxList = finCardClient.getTransactionsByCardId(finCardId, null, null);
        if (finTxList == null) return;

        for (Map<String, Object> finTx : finTxList) {
            try {
                Object txIdObj = finTx.get("cardTransactionId");
                if (txIdObj == null) continue;
                Long finTxId = ((Number) txIdObj).longValue();

                if (cardCommandFacade.existsByFinCardTransactionId(finTxId)) {
                    continue;
                }

                Object balanceObj = finTx.get("transactionBalance");
                BigDecimal balance = (balanceObj != null) ? new BigDecimal(balanceObj.toString()) : BigDecimal.ZERO;

                String txDateStr = (String) finTx.get("transactionDate");
                String txTimeStr = (String) finTx.get("transactionTime");

                CardTransactionSyncDto txDto = CardTransactionSyncDto.builder()
                        .cardId(internalCardId)
                        .finCardTransactionId(finTxId)
                        .transactionUniqueNo((String) finTx.get("transactionUniqueNo"))
                        .categoryId(finTx.get("categoryId") != null ? ((Number) finTx.get("categoryId")).longValue() : null)
                        .categoryName((String) finTx.get("categoryName"))
                        .merchantId(finTx.get("merchantId") != null ? ((Number) finTx.get("merchantId")).longValue() : null)
                        .merchantName((String) finTx.get("merchantName"))
                        .bankUserId(bankUserId)
                        .transactionDate(txDateStr != null ? LocalDate.parse(txDateStr) : LocalDate.now())
                        .transactionTime(txTimeStr != null ? LocalTime.parse(txTimeStr) : LocalTime.now())
                        .transactionBalance(balance)
                        .cardStatus((String) finTx.get("cardStatus"))
                        .build();
                cardCommandFacade.saveCardTransaction(txDto);
            } catch (Exception e) {
                log.error("Failed to sync card transaction item: {}", finTx, e);
            }
        }
    }
}
