package com.poco.core.budget.domain.repository;

import com.poco.core.budget.domain.model.BudgetAdjustment;
import java.util.List;
import java.util.Optional;

public interface BudgetAdjustmentRepository {
    BudgetAdjustment save(BudgetAdjustment adjustment);
    Optional<BudgetAdjustment> findById(Long id);
    List<BudgetAdjustment> findAllByUserIdAndYearMonthOrderByCreatedAtDesc(Long userId, String yearMonth);
}
