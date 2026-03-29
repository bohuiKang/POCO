package com.poco.core.distribution.domain.repository;

import com.poco.core.distribution.domain.model.BudgetDistributionProposal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BudgetDistributionProposalRepository extends JpaRepository<BudgetDistributionProposal, Long> {

    Optional<BudgetDistributionProposal> findTopByUserIdAndYearMonthAndStatusOrderByCreatedAtDesc(
            Long userId, String yearMonth, String status);

    boolean existsByUserIdAndYearMonthAndStatus(Long userId, String yearMonth, String status);

    Optional<BudgetDistributionProposal> findTopByUserIdAndStatusAndTypeOrderByCreatedAtDesc(Long userId, String status, String type);

    Optional<BudgetDistributionProposal> findTopByUserIdAndYearMonthAndStatusAndType(Long userId, String yearMonth, String status, String type);

    Optional<BudgetDistributionProposal> findTopByUserIdAndStatusAndTypeAndConfirmedAtGreaterThanOrderByConfirmedAtAsc(
            Long userId, String status, String type, java.time.LocalDateTime confirmedAt);
}
