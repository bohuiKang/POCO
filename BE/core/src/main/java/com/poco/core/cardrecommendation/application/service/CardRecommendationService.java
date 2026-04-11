package com.poco.core.cardrecommendation.application.service;

import com.poco.core.cardrecommendation.api.response.*;
import com.poco.core.cardrecommendation.domain.model.*;
import com.poco.core.cardrecommendation.domain.repository.*;
import com.poco.core.cardrecommendation.infrastructure.client.AiSimulationClient;
import com.poco.core.cardrecommendation.infrastructure.client.AiSimulationClient.*;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import com.poco.core.transaction.infrastructure.persistence.JpaTransactionRepository;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;


@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CardRecommendationService {

    private final CardRecommendationRepository cardRecommendationRepository;
    private final CardProductRepository cardProductRepository;
    private final JpaTransactionRepository transactionRepository;
    private final MainCategoryRepository mainCategoryRepository;
    private final AiSimulationClient aiSimulationClient;

    /**
     * AI 서버에 카드 추천 시뮬레이션을 요청하고 결과를 저장합니다.
     *
     * 기술 흐름 문서 Phase 2 구현:
     * 1. 지출 데이터 집계 (isReflectedInSpending=true 기준, 카테고리명으로 그루핑)
     * 2. 카드 후보 목록 구성 (CardProduct → CardCandidateDto)
     * 3. AI 서버(/api/v1/simulate) 호출
     * 4. SimulationResponse → CardRecommendation 엔티티로 변환 및 저장
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public List<CardRecommendationResponse> createRecommendations(Long userId, String yearMonth) {

        // Phase 1: 사용자 지출 데이터 집계
        List<Transaction> transactions;
        int year;
        int month;
        
        if (yearMonth != null && yearMonth.length() == 6) {
            year = Integer.parseInt(yearMonth.substring(0, 4));
            month = Integer.parseInt(yearMonth.substring(4, 6));
        } else {
            java.time.YearMonth now = java.time.YearMonth.now();
            year = now.getYear();
            month = now.getMonthValue();
        }
        
        java.time.LocalDateTime start = java.time.LocalDateTime.of(year, month, 1, 0, 0);
        java.time.LocalDateTime end = start.plusMonths(1).minusSeconds(1);
        transactions = transactionRepository.findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(userId, start, end);

        // categoryId → categoryName 매핑 (AI 서버는 카테고리명을 기대함)
        Map<Long, String> categoryIdToName = mainCategoryRepository.findAll().stream()
                .collect(Collectors.toMap(
                        c -> c.getMainCategoryId(),
                        c -> c.getCategoryName().toUpperCase(),
                        (existing, replacement) -> existing
                ));

        // isReflectedInSpending=true인 지출만 카테고리명 기준으로 집계
        Map<String, Integer> categorySpending = transactions.stream()
                .filter(t -> t.isReflectedInSpending() && t.getMainCategoryId() != null)
                .collect(Collectors.groupingBy(
                        t -> categoryIdToName.getOrDefault(t.getMainCategoryId(), "UNKNOWN"),
                        Collectors.summingInt(t -> t.getTransactionAmount().abs().intValue())
                ));

        int totalSpending = categorySpending.values().stream().mapToInt(Integer::intValue).sum();

        // yearMonth 6자리("202603") → "2026-03" 형식 변환
        String monthFormatted = (yearMonth != null && yearMonth.length() == 6)
                ? yearMonth.substring(0, 4) + "-" + yearMonth.substring(4, 6)
                : java.time.YearMonth.now().toString();

        SpendingProfileDto spendingProfile = new SpendingProfileDto(
                String.valueOf(userId),
                monthFormatted,
                categorySpending,
                totalSpending
        );

        // Phase 2: 카드 후보 목록 구성
        List<CardProduct> products = cardProductRepository.findAllWithBenefits();

        List<CardCandidateDto> cardCandidates = products.stream().map(product -> {
            List<String> benefitCats = product.getBenefits().stream()
                    .map(b -> b.getBenefitCategoryName() != null ? b.getBenefitCategoryName().toUpperCase() : "")
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .collect(Collectors.toList());

            // 혜택율 기반 예상 절약액 사전 계산 (AI 참고용)
            int estimatedBenefit = product.getBenefits().stream()
                    .mapToInt(b -> {
                        String cat = b.getBenefitCategoryName() != null ? b.getBenefitCategoryName().toUpperCase() : "";
                        int spent = categorySpending.getOrDefault(cat, 0);
                        double rate = b.getDiscountRate() != null ? b.getDiscountRate().doubleValue() / 100.0 : 0.0;
                        return (int) (spent * rate);
                    })
                    .sum();

            return new CardCandidateDto(
                    String.valueOf(product.getCardProductId()),
                    product.getCardName(),
                    benefitCats,
                    estimatedBenefit,
                    estimatedBenefit,   // monthly_limit: actual_benefit = min(estimated, limit) = estimatedBenefit
                    0,  // min_spending_requirement
                    0,  // annual_fee
                    product.getCardIssuerName()
            );
        }).filter(c -> !c.getBenefitCategories().isEmpty()).collect(Collectors.toList());

        // Phase 3: AI 서버 시뮬레이션 호출
        log.info("AI 카드 시뮬레이션 요청 - userId: {}, month: {}, 카드 후보 수: {}",
                userId, monthFormatted, cardCandidates.size());

        AiSimulationRequest request = new AiSimulationRequest(spendingProfile, cardCandidates);
        AiSimulationResponse aiResponse = aiSimulationClient.simulate(request);

        // Phase 4: AI 응답 → CardRecommendation 변환 후 저장
        List<CardRecommendation> recommendations = new ArrayList<>();

        // 1순위 추천 카드
        RecommendedCardInfo recommended = aiResponse.getRecommendedCard();
        if (recommended != null) {
            try {
                Long cardProductId = Long.parseLong(recommended.getCardId());
                products.stream()
                        .filter(p -> p.getCardProductId().equals(cardProductId))
                        .findFirst()
                        .ifPresent(product -> {
                            List<String> reasonTexts = aiResponse.getReasons() != null && !aiResponse.getReasons().isEmpty()
                                    ? aiResponse.getReasons() : List.of(aiResponse.getSummary());
                            CardRecommendation rec = CardRecommendation.builder()
                                    .userId(userId)
                                    .cardProduct(product)
                                    .expectedMonthlySavings(BigDecimal.valueOf(recommended.getExpectedBenefit()))
                                    .build();
                            reasonTexts.stream().limit(3).forEach(r ->
                                    rec.getRecommendedReasons().add(
                                            CardRecommendationReason.builder()
                                                    .cardRecommendation(rec)
                                                    .reasonText(r)
                                                    .build()));
                            recommendations.add(rec);
                        });
            } catch (NumberFormatException e) {
                log.warn("AI 서버가 반환한 card_id를 파싱할 수 없습니다: {}", recommended.getCardId());
            }
        }

        // 2~3순위: comparison 카드
        if (aiResponse.getComparison() != null) {
            for (ComparisonCardInfo comp : aiResponse.getComparison()) {
                try {
                    Long cardProductId = Long.parseLong(comp.getCardId());
                    products.stream()
                            .filter(p -> p.getCardProductId().equals(cardProductId))
                            .findFirst()
                            .ifPresent(product -> {
                                String reasonText = comp.getNotes() != null ? comp.getNotes()
                                        : product.getCardName() + " 카드가 소비 패턴에 유리합니다.";
                                CardRecommendation rec = CardRecommendation.builder()
                                        .userId(userId)
                                        .cardProduct(product)
                                        .expectedMonthlySavings(BigDecimal.valueOf(comp.getExpectedBenefit()))
                                        .build();
                                rec.getRecommendedReasons().add(
                                        CardRecommendationReason.builder()
                                                .cardRecommendation(rec)
                                                .reasonText(reasonText)
                                                .build());
                                recommendations.add(rec);
                            });
                } catch (NumberFormatException e) {
                    log.warn("비교 카드 card_id 파싱 실패: {}", comp.getCardId());
                }
            }
        }

        cardRecommendationRepository.saveAll(recommendations);
        log.info("카드 추천 저장 완료 - userId: {}, 추천 카드 수: {}", userId, recommendations.size());

        return toResponseList(recommendations);
    }

    public List<CardRecommendationResponse> getRecommendations(Long userId) {
        List<CardRecommendation> list = cardRecommendationRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        return toResponseList(list);
    }

    public CardRecommendationResponse getRecommendationDetail(Long userId, Long recommendationId) {
        CardRecommendation rec = cardRecommendationRepository.findById(recommendationId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        if (!rec.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }

        return toResponse(rec);
    }

    public PaginationResponse<CardProductSummaryResponse> getCardProducts(String categoryName, Pageable pageable) {
        Page<CardProduct> page;
        if (categoryName != null && !categoryName.isBlank()) {
            page = cardProductRepository.findAllByBenefitsBenefitCategoryNameContaining(categoryName, pageable);
        } else {
            page = cardProductRepository.findAll(pageable);
        }

        return PaginationResponse.from(page.map(p -> CardProductSummaryResponse.builder()
                .cardProductId(p.getCardProductId())
                .cardName(p.getCardName())
                .issuerName(p.getCardIssuerName())
                .build()));
    }

    public CardProductDetailResponse getCardProduct(Long cardProductId) {
        CardProduct p = cardProductRepository.findById(cardProductId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        return CardProductDetailResponse.builder()
                .cardProductId(p.getCardProductId())
                .cardName(p.getCardName())
                .issuerName(p.getCardIssuerName())
                .cardImageUrl(p.getCardImageUrl())
                .build();
    }

    public List<CardBenefitResponse> getCardBenefits(Long cardProductId) {
        CardProduct p = cardProductRepository.findById(cardProductId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        return p.getBenefits().stream()
                .map(b -> CardBenefitResponse.builder()
                        .cardProductBenefitId(b.getCardProductBenefitId())
                        .itemCategory(b.getBenefitCategoryName())
                        .title(b.getBenefitName())
                        .content(String.format("%s 카테고리 %.0f%% 혜택",
                                b.getBenefitCategoryName(), b.getDiscountRate()))
                        .benefitRate(b.getDiscountRate())
                        .build())
                .collect(Collectors.toList());
    }

    // ── 내부 변환 헬퍼 ────────────────────────────────────────────

    private CardRecommendationResponse toResponse(CardRecommendation r) {
        return CardRecommendationResponse.builder()
                .cardRecommendationId(r.getCardRecommendationId())
                .cardProductId(r.getCardProduct().getCardProductId())
                .cardName(r.getCardProduct().getCardName())
                .cardIssuer(r.getCardProduct().getCardIssuerName())
                .cardImageUrl(r.getCardProduct().getCardImageUrl())
                .expectedBenefitAmount(r.getExpectedMonthlySavings())
                .recommendedReasons(r.getRecommendedReasons().stream()
                        .map(CardRecommendationReason::getReasonText)
                        .collect(Collectors.toList()))
                .build();
    }

    private List<CardRecommendationResponse> toResponseList(List<CardRecommendation> list) {
        return list.stream().map(this::toResponse).collect(Collectors.toList());
    }
}
