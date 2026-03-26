package com.poco.core.transaction.domain.repository;

import com.poco.core.transaction.domain.model.Transaction;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public interface TransactionRepository {
    Optional<Transaction> findById(Long transactionId);
    List<Transaction> findAllByUserId(Long userId);
    List<Transaction> findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(Long userId, LocalDateTime start, LocalDateTime end);
    List<Transaction> findAllByAccountId(Long accountId);
    List<Transaction> findAllByCardIdOrderByTransactionAtDesc(Long cardId);
    boolean existsByFinTransactionId(Long finTransactionId);
    boolean existsByTransactionUniqueNo(String transactionUniqueNo);
    Transaction save(Transaction transaction);
    <S extends Transaction> java.util.List<S> saveAll(Iterable<S> transactions);
    Transaction saveAndFlush(Transaction transaction);
    /** N+1 제거용: 계좌의 기존 finTransactionId를 한 번에 조회 */
    Set<Long> findAllFinTransactionIdsByAccountId(Long accountId);
    /** STEP 2: 카테고리별 지출 합계를 단 1번 GROUP BY 쿼리로 반환 */
    Map<Long, java.math.BigDecimal> sumSpentAmountGroupByCategory(Long userId, LocalDateTime start, LocalDateTime end);
}
