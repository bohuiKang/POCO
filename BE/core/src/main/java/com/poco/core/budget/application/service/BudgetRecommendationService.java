package com.poco.core.budget.application.service;

import com.poco.core.budget.api.request.BudgetRecommendationRequest;
import com.poco.core.budget.api.response.BudgetRecommendationResponse;
import com.poco.core.budget.domain.model.BudgetRecommendation;
import com.poco.core.budget.domain.model.BudgetRecommendationItem;
import com.poco.core.budget.domain.repository.BudgetRecommendationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BudgetRecommendationService {

    private final BudgetRecommendationRepository budgetRecommendationRepository;

    @Transactional
    public BudgetRecommendationResponse createRecommendation(BudgetRecommendationRequest request) {
        // 실제로는 소비 로그를 상위 카테고리별로 집계하여 추천 금액을 산출해야 함 (Simulated)
        BudgetRecommendation recommendation = BudgetRecommendation.builder()
                .userId(request.getUserId())
                .scope(request.getScope())
                .yearMonth(request.getYearMonth())
                .build();

        // 더미 추천 항목 생성 (식비, 교통, 주거 등)
        recommendation.addItem(BudgetRecommendationItem.builder()
                .mainCategoryId(1L) // 식비 (가정)
                .recommendedAmount(new BigDecimal("500000"))
                .build());
        recommendation.addItem(BudgetRecommendationItem.builder()
                .mainCategoryId(2L) // 교통
                .recommendedAmount(new BigDecimal("150000"))
                .build());

        BudgetRecommendation saved = budgetRecommendationRepository.save(recommendation);

        return BudgetRecommendationResponse.builder()
                .budgetRecommendationId(saved.getBudgetRecommendationId())
                .scope(saved.getScope())
                .yearMonth(saved.getYearMonth())
                .itemCount(saved.getItems().size())
                .build();
    }

    public List<BudgetRecommendationResponse> getRecommendations(Long userId) {
        return budgetRecommendationRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(r -> BudgetRecommendationResponse.builder()
                        .budgetRecommendationId(r.getBudgetRecommendationId())
                        .scope(r.getScope())
                        .yearMonth(r.getYearMonth())
                        .itemCount(r.getItems().size())
                        .build())
                .collect(Collectors.toList());
    }
}
