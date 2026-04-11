package com.poco.core.budget.domain.repository;

import com.poco.core.budget.domain.model.BudgetRecommendation;
import java.util.List;
import java.util.Optional;

public interface BudgetRecommendationRepository {
    BudgetRecommendation save(BudgetRecommendation recommendation);
    Optional<BudgetRecommendation> findById(Long id);
    List<BudgetRecommendation> findAllByUserIdOrderByCreatedAtDesc(Long userId);
}
