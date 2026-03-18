package com.poco.core.budget.domain.repository;

import com.poco.core.budget.domain.model.BudgetAdjustment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BudgetAdjustmentRepository extends JpaRepository<BudgetAdjustment, Long> {
    List<BudgetAdjustment> findAllByUserIdAndYearMonthOrderByCreatedAtDesc(Long userId, String yearMonth);
}
