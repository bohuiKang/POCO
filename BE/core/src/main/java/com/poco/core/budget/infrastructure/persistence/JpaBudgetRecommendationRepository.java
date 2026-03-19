package com.poco.core.budget.infrastructure.persistence;

import com.poco.core.budget.domain.model.BudgetRecommendation;
import com.poco.core.budget.domain.repository.BudgetRecommendationRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JpaBudgetRecommendationRepository extends JpaRepository<BudgetRecommendation, Long>, BudgetRecommendationRepository {
    List<BudgetRecommendation> findAllByUserIdOrderByCreatedAtDesc(Long userId);
}
