package com.poco.core.cardrecommendation.domain.repository;

import com.poco.core.cardrecommendation.domain.model.CardRecommendation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CardRecommendationRepository extends JpaRepository<CardRecommendation, Long> {
    Page<CardRecommendation> findAllByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    List<CardRecommendation> findAllByUserIdOrderByCreatedAtDesc(Long userId);
}
