package com.poco.core.budget.infrastructure.persistence;

import com.poco.core.budget.domain.model.Budget;
import com.poco.core.budget.domain.repository.BudgetRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JpaBudgetRepository extends JpaRepository<Budget, Long>, BudgetRepository {
    Optional<Budget> findByUserIdAndBudgetYearMonthAndMainCategoryId(Long userId, String budgetYearMonth, Long mainCategoryId);
    List<Budget> findAllByUserIdAndBudgetYearMonth(Long userId, String budgetYearMonth);
}
