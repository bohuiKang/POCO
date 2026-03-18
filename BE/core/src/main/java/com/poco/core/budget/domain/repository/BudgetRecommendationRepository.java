package com.poco.core.budget.domain.repository;

import com.poco.core.budget.domain.model.BudgetRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BudgetRecommendationRepository extends JpaRepository<BudgetRecommendation, Long> {
    List<BudgetRecommendation> findAllByUserIdOrderByCreatedAtDesc(Long userId);
}
