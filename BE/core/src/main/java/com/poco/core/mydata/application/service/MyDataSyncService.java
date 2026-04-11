package com.poco.core.mydata.application.service;

import com.poco.core.account.api.facade.AccountCommandFacade;
import com.poco.core.account.api.facade.AccountSyncDto;

import com.poco.core.mydata.infrastructure.client.FinAccountClient;
import com.poco.core.card.api.facade.CardCommandFacade;
import com.poco.core.card.api.facade.CardSyncDto;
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
            // sync 완료 후: CHECK_CARD와 동시각/동금액 중복 WITHDRAWAL_TRANSFER 일괄 삭제
            int removed = transactionCommandFacade.deduplicateWithdrawalTransfers();
            log.info("Full sync completed for bankUserId: {}. Removed {} duplicate withdrawal transfers.", bankUserId, removed);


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

        // 카드 내역을 별도 카드 테이블이 아닌 transactions 테이블에 직접 저장합니다.
        // 이미 해당 카드 내역이 transactions 테이블에 저장됐는지를 transactionUniqueNo로 판단합니다.
        java.util.List<TransactionSyncDto> dtoList = new java.util.ArrayList<>();

        // 연결 계좌 내부 ID 조회 (중복 출금이체 제거 시 accountId 필요)
        Long linkedAccountId = cardCommandFacade.findLinkedAccountId(internalCardId);

        for (Map<String, Object> finTx : finTxList) {
            try {
                Object txIdObj = finTx.get("cardTransactionId");
                if (txIdObj == null) continue;

                String txUniqueNo = (String) finTx.get("transactionUniqueNo");
                // 이미 transactions 테이블에 해당 카드 내역이 존재하면 스킵
                if (txUniqueNo != null && transactionCommandFacade.existsByTransactionUniqueNo(txUniqueNo)) {
                    continue;
                }

                Object balanceObj = finTx.get("transactionBalance");
                BigDecimal balance = (balanceObj != null) ? new BigDecimal(balanceObj.toString()) : BigDecimal.ZERO;

                String txDateStr = (String) finTx.get("transactionDate");
                String txTimeStr = (String) finTx.get("transactionTime");

                // 카드사에서 내려오는 categoryId를 POCO내부 카테고리와 매핑
                Long finCategoryId = finTx.get("categoryId") != null ? ((Number) finTx.get("categoryId")).longValue() : null;
                Long mainCategoryId = mapFinCategoryToMain(finCategoryId);

                TransactionSyncDto txDto = TransactionSyncDto.builder()
                        .accountId(linkedAccountId)
                        .finTransactionId(null) // 카드 내역은 finTransactionId 없음
                        .transactionUniqueNo(txUniqueNo)
                        .transactionDate(txDateStr != null ? LocalDate.parse(txDateStr) : LocalDate.now())
                        .transactionTime(txTimeStr != null ? LocalTime.parse(txTimeStr) : LocalTime.now())
                        .transactionType("CHECK_CARD")
                        .transactionTypeName("카드결제")
                        .transactionBalance(balance)
                        .transactionAfterBalance(BigDecimal.ZERO)
                        .transactionSummary((String) finTx.get("merchantName"))
                        .merchantName((String) finTx.get("merchantName"))
                        .mainCategoryId(mainCategoryId)
                        .subCategoryId(null)
                        .bankUserId(bankUserId)
                        .isCheckCardPayment(true)
                        .build();
                dtoList.add(txDto);
            } catch (Exception e) {
                log.error("Failed to parse card transaction item: {}", finTx, e);
            }
        }
        if (!dtoList.isEmpty()) {
            transactionCommandFacade.saveAllTransactions(dtoList, userId);
        }
    }

    /**
     * fin 서버 카드 categoryId → POCO 코어 mainCategoryId 매핑
     *
     * fin DB merchants 테이블 실제 값 (merchant_id = category_id):
     *   1=스타벅스(카페), 2=배달의민족(배달), 3=이마트(마트),
     *   4=카카오T(교통), 5=CGV(문화), 6=올리브영(뷰티)
     *
     * POCO 내부 카테고리: 1=식비, 2=생활비, 3=교통비, 4=주거/고정비, 5=여가, 6=의료, 7=저축
     */
    private Long mapFinCategoryToMain(Long finCategoryId) {
        if (finCategoryId == null) return null;
        return switch (finCategoryId.intValue()) {
            case 1, 2 -> 1L; // 스타벅스(카페)/배달의민족(배달) → 식비
            case 3, 6 -> 2L; // 이마트(마트)/올리브영(뷰티) → 생활비
            case 4 -> 3L;    // 카카오T(교통) → 교통비
            case 5 -> 5L;    // CGV(문화) → 여가
            default -> null;
        };
    }
}

