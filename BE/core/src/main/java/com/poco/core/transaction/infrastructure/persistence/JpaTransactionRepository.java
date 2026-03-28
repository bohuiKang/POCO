package com.poco.core.transaction.infrastructure.persistence;

import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Repository
public interface JpaTransactionRepository extends JpaRepository<Transaction, Long>, TransactionRepository {
    List<Transaction> findAllByUserIdOrderByTransactionAtDescTransactionIdDesc(Long userId);
    List<Transaction> findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(Long userId, LocalDateTime start, LocalDateTime end);
    List<Transaction> findAllByAccountIdOrderByTransactionAtDesc(Long accountId);
    List<Transaction> findAllByCardIdOrderByTransactionAtDesc(Long cardId);

    /** N+1 제거: 계좌 내 기존 finTransactionId를 한 번에 조회 */
    @Query("SELECT t.finTransactionId FROM Transaction t WHERE t.accountId = :accountId AND t.finTransactionId IS NOT NULL")
    Set<Long> findAllFinTransactionIdsByAccountId(@Param("accountId") Long accountId);

    /** STEP 2: 카테고리별 지출 합계 (N번 반복 조회 → 1번 GROUP BY) */
    @Query("""
        SELECT t.mainCategoryId, SUM(t.transactionAmount)
        FROM Transaction t
        WHERE t.userId = :userId
          AND t.transactionAt BETWEEN :start AND :end
          AND t.isReflectedInSpending = true
          AND t.transactionKind NOT LIKE '%DEPOSIT%'
          AND t.mainCategoryId IS NOT NULL
        GROUP BY t.mainCategoryId
        """)
    List<Object[]> sumSpentAmountRaw(
            @Param("userId") Long userId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    /** Object[] 매핑을 Map으로 변환하는 default 메서드 */
    default Map<Long, BigDecimal> sumSpentAmountGroupByCategory(Long userId, LocalDateTime start, LocalDateTime end) {
        return sumSpentAmountRaw(userId, start, end).stream()
                .collect(Collectors.toMap(
                        row -> ((Number) row[0]).longValue(),
                        row -> row[1] != null ? (BigDecimal) row[1] : BigDecimal.ZERO
                ));
    }
}
