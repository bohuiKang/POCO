package com.poco.core.cardrecommendation.application.service;

import com.poco.core.cardrecommendation.api.response.*;
import com.poco.core.cardrecommendation.domain.model.*;
import com.poco.core.cardrecommendation.domain.repository.*;
import com.poco.core.transaction.infrastructure.persistence.JpaTransactionRepository;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
    public List<CardRecommendationResponse> createRecommendations(Long userId, String yearMonth) {
        // [TODO] 향후 카드 추천 시뮬레이션 로직은 AI 서버로 위임 예정
        // Core Server 역할: AI 서버에 대상 UserId(및 분석 기간) 정보만 전달하여 프로세스 트리거
        // AI Server 역할: 동일 DB의 유저 소비 내역을 직접 조회하여 분석 및 최적 카드 추천 수행
        
        // 현재는 코어 서버 내부의 단순 가산 로직으로 시뮬레이션 수행
        // 1. 사용자의 소비 내역 집계 (yearMonth가 있으면 해당 월, 없으면 최근 내역 전체 혹은 1개월 등)
        List<Transaction> transactions;
        if (yearMonth != null && yearMonth.length() == 6) {
            int year = Integer.parseInt(yearMonth.substring(0, 4));
            int month = Integer.parseInt(yearMonth.substring(4, 6));
            java.time.LocalDateTime start = java.time.LocalDateTime.of(year, month, 1, 0, 0);
            java.time.LocalDateTime end = start.plusMonths(1).minusSeconds(1);
            transactions = transactionRepository.findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(userId, start, end);
        } else {
            transactions = transactionRepository.findAllByUserIdOrderByTransactionAtDesc(userId);
        }

        Map<Long, BigDecimal> categorySpending = transactions.stream()
                .filter(t -> t.getTransactionAmount().compareTo(BigDecimal.ZERO) < 0) // 지출만
                .collect(Collectors.groupingBy(
                        t -> t.getMainCategoryId(),
                        Collectors.reducing(BigDecimal.ZERO, t -> t.getTransactionAmount().abs(), BigDecimal::add)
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
                        .expectedBenefitAmount(r.getExpectedMonthlySavings())
                        .recommendedReasons(r.getRecommendedReasons().stream()
                                .map(CardRecommendationReason::getReasonText)
                                .collect(Collectors.toList()))
                        .build())
                .collect(Collectors.toList());
    }

    public PaginationResponse<CardRecommendationResponse> getRecommendations(Long userId, String yearMonth, Pageable pageable) {
        Page<CardRecommendation> page = cardRecommendationRepository.findAllByUserIdOrderByCreatedAtDesc(userId, pageable);
        
        // 추천 내역이 없으면 새로 생성 (최초 1회 동원)
        if (page.isEmpty()) {
            createRecommendations(userId, yearMonth);
            page = cardRecommendationRepository.findAllByUserIdOrderByCreatedAtDesc(userId, pageable);
        }

        return PaginationResponse.from(page.map(r -> CardRecommendationResponse.builder()
                .cardRecommendationId(r.getCardRecommendationId())
                .cardProductId(r.getCardProduct().getCardProductId())
                .cardName(r.getCardProduct().getCardName())
                .cardIssuer(r.getCardProduct().getCardIssuer())
                .cardImageUrl(r.getCardProduct().getCardImageUrl())
                .expectedBenefitAmount(r.getExpectedMonthlySavings())
                .recommendedReasons(r.getRecommendedReasons().stream()
                        .map(CardRecommendationReason::getReasonText)
                        .collect(Collectors.toList()))
                .build()));
    }

    public CardRecommendationResponse getRecommendationDetail(Long userId, Long recommendationId) {
        CardRecommendation rec = cardRecommendationRepository.findById(recommendationId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
        
        if (!rec.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }

        return CardRecommendationResponse.builder()
                .cardRecommendationId(rec.getCardRecommendationId())
                .cardProductId(rec.getCardProduct().getCardProductId())
                .cardName(rec.getCardProduct().getCardName())
                .cardIssuer(rec.getCardProduct().getCardIssuer())
                .cardImageUrl(rec.getCardProduct().getCardImageUrl())
                .expectedBenefitAmount(rec.getExpectedMonthlySavings())
                .recommendedReasons(rec.getRecommendedReasons().stream()
                        .map(CardRecommendationReason::getReasonText)
                        .collect(Collectors.toList()))
                .build();
    }

    public PaginationResponse<CardProductSummaryResponse> getCardProducts(Long categoryId, Pageable pageable) {
        Page<CardProduct> page;
        if (categoryId != null) {
            page = cardProductRepository.findAllByBenefitsMainCategoryId(categoryId, pageable);
        } else {
            page = cardProductRepository.findAll(pageable);
        }

        return PaginationResponse.from(page.map(p -> CardProductSummaryResponse.builder()
                .cardProductId(p.getCardProductId())
                .cardName(p.getCardName())
                .issuerName(p.getCardIssuer())
                .build()));
    }

    public CardProductDetailResponse getCardProduct(Long cardProductId) {
        CardProduct p = cardProductRepository.findById(cardProductId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
        
        return CardProductDetailResponse.builder()
                .cardProductId(p.getCardProductId())
                .cardName(p.getCardName())
                .issuerName(p.getCardIssuer())
                .cardImageUrl(p.getCardImageUrl())
                .baselinePerformance(p.getBaselinePerformance())
                .build();
    }

    public List<CardBenefitResponse> getCardBenefits(Long cardProductId) {
        CardProduct p = cardProductRepository.findById(cardProductId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
                
        return p.getBenefits().stream()
                .map(b -> CardBenefitResponse.builder()
                        .cardProductBenefitId(b.getCardProductBenefitId())
                        .itemCategory(b.getBenefitType())
                        .title(b.getBenefitDescription())
                        .content(String.format("%s 카테고리 %s%% 혜택", b.getBenefitDescription(), b.getBenefitRate().multiply(new BigDecimal(100))))
                        .benefitRate(b.getBenefitRate())
                        .build())
                .collect(Collectors.toList());
    }
}
