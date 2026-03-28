package com.poco.core.transaction.domain.repository;

import com.poco.core.transaction.domain.model.Transaction;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public interface TransactionRepository {
    Optional<Transaction> findById(Long transactionId);
    List<Transaction> findAllByUserId(Long userId);
    List<Transaction> findAllByUserIdOrderByTransactionAtDescTransactionIdDesc(Long userId);
    List<Transaction> findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(Long userId, LocalDateTime start, LocalDateTime end);
    List<Transaction> findAllByAccountId(Long accountId);
    List<Transaction> findAllByCardIdOrderByTransactionAtDesc(Long cardId);
    boolean existsByFinTransactionId(Long finTransactionId);
    boolean existsByTransactionUniqueNo(String transactionUniqueNo);
    Transaction save(Transaction transaction);
    <S extends Transaction> List<S> saveAll(Iterable<S> transactions);
    Transaction saveAndFlush(Transaction transaction);
    /** N+1 제거용: 계좌의 기존 finTransactionId를 한 번에 조회 */
    Set<Long> findAllFinTransactionIdsByAccountId(Long accountId);
    /** 카테고리별 지출 합계를 단 1번 GROUP BY 쿼리로 반환 */
    Map<Long, BigDecimal> sumSpentAmountGroupByCategory(Long userId, LocalDateTime start, LocalDateTime end);
    /** 카드 결제 중복 제거: 동시각 + 동금액 + 종류 조회 */
    Optional<Transaction> findByAccountIdAndTransactionAtAndTransactionAmountAndTransactionKind(
            Long accountId, LocalDateTime transactionAt, BigDecimal transactionAmount, String transactionKind);
    /** 중복 출금이체 삭제 */
    void delete(Transaction transaction);
    /**
     * syncAll 완료 후 중복 정리: CHECK_CARD와 동일 (accountId, transactionAt, transactionAmount)인
     * WITHDRAWAL_TRANSFER 내역을 일괄 삭제합니다.
     */
    @Modifying
    @Query("""
        DELETE FROM Transaction t
        WHERE t.transactionKind = 'WITHDRAWAL_TRANSFER'
          AND t.transactionSummary = '체크카드결제'
          AND EXISTS (
              SELECT 1 FROM Transaction c
              WHERE c.transactionKind = 'CHECK_CARD'
                AND c.userId = t.userId
                AND c.transactionAt = t.transactionAt
                AND c.transactionAmount = t.transactionAmount
          )
        """)
    int deleteWithdrawalTransfersMatchingCheckCards();
}
