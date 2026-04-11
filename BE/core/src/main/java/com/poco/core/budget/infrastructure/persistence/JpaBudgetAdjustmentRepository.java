package com.poco.core.budget.infrastructure.persistence;

import com.poco.core.budget.domain.model.BudgetAdjustment;
import com.poco.core.budget.domain.repository.BudgetAdjustmentRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JpaBudgetAdjustmentRepository extends JpaRepository<BudgetAdjustment, Long>, BudgetAdjustmentRepository {
    List<BudgetAdjustment> findAllByUserIdAndYearMonthOrderByCreatedAtDesc(Long userId, String yearMonth);
}
