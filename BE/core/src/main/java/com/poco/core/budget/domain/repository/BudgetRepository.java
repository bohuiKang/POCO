package com.poco.core.budget.domain.repository;

import com.poco.core.budget.domain.model.Budget;
import java.util.Optional;
import java.util.List;

public interface BudgetRepository {
    Budget save(Budget budget);
    Optional<Budget> findById(Long budgetId);
    Optional<Budget> findByUserIdAndBudgetYearMonthAndMainCategoryId(Long userId, String yearMonth, Long mainCategoryId);
    List<Budget> findAllByUserIdAndBudgetYearMonth(Long userId, String yearMonth);
    List<Budget> findAllByUserId(Long userId);
    <S extends Budget> List<S> saveAll(Iterable<S> budgets);
    void deleteAll(Iterable<? extends Budget> budgets);
    void deleteAllInBatch(Iterable<Budget> budgets);
}
