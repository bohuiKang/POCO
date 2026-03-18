package com.poco.core.cardrecommendation.application.service;

import com.poco.core.cardrecommendation.api.response.CardRecommendationResponse;
import com.poco.core.cardrecommendation.domain.model.CardRecommendation;
import com.poco.core.cardrecommendation.domain.model.CardRecommendationReason;
import com.poco.core.cardrecommendation.domain.repository.CardRecommendationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

import com.poco.core.cardrecommendation.domain.model.CardProduct;
import com.poco.core.cardrecommendation.domain.model.CardProductBenefit;
import com.poco.core.cardrecommendation.domain.repository.CardProductRepository;
import com.poco.core.transaction.infrastructure.persistence.JpaTransactionRepository;
import com.poco.core.transaction.domain.model.Transaction;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CardRecommendationService {

    private final CardRecommendationRepository cardRecommendationRepository;
    private final CardProductRepository cardProductRepository;
    private final JpaTransactionRepository transactionRepository;

    @Transactional
    public List<CardRecommendationResponse> createRecommendations(Long userId) {
        // 1. 사용자의 최근 1개월 지출 내역 집계
        List<Transaction> transactions = transactionRepository.findAllByUserIdOrderByTransactionAtDesc(userId);
        Map<Long, BigDecimal> categorySpending = transactions.stream()
                .filter(t -> t.getAmount().compareTo(BigDecimal.ZERO) < 0) // 지출만
                .collect(Collectors.groupingBy(
                        t -> t.getMainCategoryId(),
                        Collectors.reducing(BigDecimal.ZERO, t -> t.getAmount().abs(), BigDecimal::add)
                ));

        // 2. 모든 카드 상품의 혜택 시뮬레이션
        List<CardProduct> products = cardProductRepository.findAllWithBenefits();
        List<CardRecommendation> recommendations = new ArrayList<>();

        for (CardProduct product : products) {
            BigDecimal totalSavings = BigDecimal.ZERO;
            String topReason = "전체적인 소비 패턴에 유리합니다.";
            BigDecimal maxCategorySaving = BigDecimal.ZERO;

            for (CardProductBenefit benefit : product.getBenefits()) {
                BigDecimal spending = categorySpending.getOrDefault(benefit.getMainCategoryId(), BigDecimal.ZERO);
                BigDecimal saving = spending.multiply(benefit.getBenefitRate());
                totalSavings = totalSavings.add(saving);

                if (saving.compareTo(maxCategorySaving) > 0) {
                    maxCategorySaving = saving;
                    topReason = String.format("%s 카테고리에서 약 %s원의 혜택이 예상됩니다.", 
                        benefit.getBenefitDescription(), saving.toBigInteger());
                }
            }

            if (totalSavings.compareTo(BigDecimal.ZERO) > 0) {
                CardRecommendation rec = CardRecommendation.builder()
                        .userId(userId)
                        .cardProduct(product)
                        .expectedMonthlySavings(totalSavings)
                        .build();
                
                rec.getRecommendedReasons().add(CardRecommendationReason.builder()
                        .cardRecommendation(rec)
                        .reasonText(topReason)
                        .build());
                
                recommendations.add(rec);
            }
        }

        // 3. 혜택 금액 순 정렬 및 상위 3개 저장
        recommendations.sort(Comparator.comparing(CardRecommendation::getExpectedMonthlySavings).reversed());
        List<CardRecommendation> topRecs = recommendations.stream().limit(3).collect(Collectors.toList());
        
        cardRecommendationRepository.saveAll(topRecs);

        return topRecs.stream()
                .map(r -> CardRecommendationResponse.builder()
                        .cardRecommendationId(r.getCardRecommendationId())
                        .cardProductId(r.getCardProduct().getCardProductId())
                        .cardName(r.getCardProduct().getCardName())
                        .cardIssuer(r.getCardProduct().getCardIssuer())
                        .cardImageUrl(r.getCardProduct().getCardImageUrl())
                        .expectedMonthlySavings(r.getExpectedMonthlySavings())
                        .recommendedReasons(r.getRecommendedReasons().stream()
                                .map(CardRecommendationReason::getReasonText)
                                .collect(Collectors.toList()))
                        .build())
                .collect(Collectors.toList());
    }

    public List<CardRecommendationResponse> getRecommendations(Long userId, int limit) {
        List<CardRecommendation> recs = cardRecommendationRepository.findAllByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(0, limit));
        
        // 추천 내역이 없으면 새로 생성
        if (recs.isEmpty()) {
            return createRecommendations(userId);
        }

        return recs.stream()
                .map(r -> CardRecommendationResponse.builder()
                        .cardRecommendationId(r.getCardRecommendationId())
                        .cardProductId(r.getCardProduct().getCardProductId())
                        .cardName(r.getCardProduct().getCardName())
                        .cardIssuer(r.getCardProduct().getCardIssuer())
                        .cardImageUrl(r.getCardProduct().getCardImageUrl())
                        .expectedMonthlySavings(r.getExpectedMonthlySavings())
                        .recommendedReasons(r.getRecommendedReasons().stream()
                                .map(CardRecommendationReason::getReasonText)
                                .collect(Collectors.toList()))
                        .build())
                .collect(Collectors.toList());
    }
}
