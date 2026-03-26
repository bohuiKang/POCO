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
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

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

    /** 동일 userId의 중복 sync 실행 방지 */
    private final ConcurrentHashMap<Long, Boolean> syncInProgress = new ConcurrentHashMap<>();

    /** I/O Bound 작업을 위한 전용 스레드 풀 (커넥션 풀과 유사하게 20개 예약) */
    private final ExecutorService myDataSyncExecutor = Executors.newFixedThreadPool(20);

    public void syncAll(Long bankUserId) {
        syncAll(bankUserId, null);
    }

    public void syncAll(Long bankUserId, Long userId) {
        // 동일 userId 중복 sync 방지
        if (userId != null && syncInProgress.putIfAbsent(userId, Boolean.TRUE) != null) {
            log.info("[sync] userId={} sync already in progress, skipping duplicate call", userId);
            return;
        }
        try {
            log.info("Starting full sync for bankUserId: {}, userId: {}", bankUserId, userId);
            java.util.concurrent.CompletableFuture<Void> accountsFuture = java.util.concurrent.CompletableFuture.runAsync(() -> syncAccounts(bankUserId, userId), myDataSyncExecutor);
            java.util.concurrent.CompletableFuture<Void> cardsFuture = java.util.concurrent.CompletableFuture.runAsync(() -> syncCards(bankUserId, userId), myDataSyncExecutor);
            java.util.concurrent.CompletableFuture.allOf(accountsFuture, cardsFuture).join();
            log.info("Full sync completed for bankUserId: {}", bankUserId);

            if (userId != null) {
                try {
                    budgetDistributionService.tryCreateProposal(userId, false);
                } catch (Exception e) {
                    log.warn("Budget distribution detection failed: {}", e.getMessage());
                }
            }
        } finally {
            if (userId != null) syncInProgress.remove(userId);
        }
    }

    public void syncAccounts(Long bankUserId) {
        syncAccounts(bankUserId, null);
    }

    public void syncAccounts(Long bankUserId, Long userId) {
        List<Map<String, Object>> finAccounts = finAccountClient.getAccountsByUserId(bankUserId);
        if (finAccounts == null) return;

        java.util.List<java.util.concurrent.CompletableFuture<Void>> futures = finAccounts.stream()
                .map(finAcc -> java.util.concurrent.CompletableFuture.runAsync(() -> {
                    try {
                        Object accountIdObj = finAcc.get("accountId");
                        if (accountIdObj == null) return;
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
                        syncAccountTransactions(internalAccountId, finAccountId, bankUserId, userId);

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
                }, myDataSyncExecutor))
                .collect(java.util.stream.Collectors.toList());

        java.util.concurrent.CompletableFuture.allOf(futures.toArray(new java.util.concurrent.CompletableFuture[0])).join();

    }

    private void syncAccountTransactions(Long internalAccountId, Long finAccountId, Long bankUserId, Long userId) {
        List<Map<String, Object>> finTransactions = finAccountClient.getTransactionsByAccountId(finAccountId, null, null);
        if (finTransactions == null) return;

        // N+1 제거: 기존 finTransactionId 목록을 한 번에 조회해 Set으로 캐시
        Set<Long> existingFinIds = transactionCommandFacade.findAllFinTransactionIdsByAccountId(internalAccountId);
        java.util.List<TransactionSyncDto> dtoList = new java.util.ArrayList<>();

        for (Map<String, Object> finTx : finTransactions) {
            try {
                Object txIdObj = finTx.get("accountTransactionId");
                if (txIdObj == null) continue;
                Long finTxId = ((Number) txIdObj).longValue();

                // Set 조회 (O(1)) — DB 왕복 없음
                if (existingFinIds.contains(finTxId)) {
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
                dtoList.add(txDto);
            } catch (Exception e) {
                log.error("Failed to parse account transaction item: {}", finTx, e);
            }
        }
        if (!dtoList.isEmpty()) {
            transactionCommandFacade.saveAllTransactions(dtoList, userId);
        }
    }

    public void syncCards(Long bankUserId, Long userId) {
        List<Map<String, Object>> finCards = finCardClient.getCardsByUserId(bankUserId);
        if (finCards == null) return;

        java.util.List<java.util.concurrent.CompletableFuture<Void>> futures = finCards.stream()
                .map(finCard -> java.util.concurrent.CompletableFuture.runAsync(() -> {
                    try {
                        Object cardIdObj = finCard.get("cardId");
                        if (cardIdObj == null) return;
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
                        syncCardTransactions(internalCardId, finCardId, bankUserId, userId);
                    } catch (Exception e) {
                        log.error("Failed to sync card item: {}", finCard, e);
                    }
                }, myDataSyncExecutor))
                .collect(java.util.stream.Collectors.toList());

        java.util.concurrent.CompletableFuture.allOf(futures.toArray(new java.util.concurrent.CompletableFuture[0])).join();
    }

    private void syncCardTransactions(Long internalCardId, Long finCardId, Long bankUserId, Long userId) {
        List<Map<String, Object>> finTxList = finCardClient.getTransactionsByCardId(finCardId, null, null);
        if (finTxList == null) return;

        // N+1 제거: 카드별 기존 finCardTransactionId를 한 번에 조회
        Set<Long> existingFinIds = cardCommandFacade.findAllFinCardTransactionIdsByCardId(internalCardId);
        java.util.List<CardTransactionSyncDto> dtoList = new java.util.ArrayList<>();

        for (Map<String, Object> finTx : finTxList) {
            try {
                Object txIdObj = finTx.get("cardTransactionId");
                if (txIdObj == null) continue;
                Long finTxId = ((Number) txIdObj).longValue();

                // Set 조회 (O(1)) — DB 왕복 없음
                if (existingFinIds.contains(finTxId)) {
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
                dtoList.add(txDto);
            } catch (Exception e) {
                log.error("Failed to parse card transaction item: {}", finTx, e);
            }
        }
        if (!dtoList.isEmpty()) {
            cardCommandFacade.saveAllCardTransactions(dtoList, userId);
        }
    }
}

