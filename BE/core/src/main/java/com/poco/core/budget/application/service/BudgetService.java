package com.poco.core.budget.application.service;

import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.budget.api.request.BudgetRequest;
import com.poco.core.budget.api.response.*;
import com.poco.core.budget.domain.model.Budget;
import com.poco.core.budget.domain.model.BudgetAdjustment;
import com.poco.core.budget.domain.model.BudgetRecommendation;
import com.poco.core.budget.domain.repository.BudgetAdjustmentRepository;
import com.poco.core.budget.domain.repository.BudgetRecommendationRepository;
import com.poco.core.budget.domain.repository.BudgetRepository;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;
    private final BudgetRecommendationRepository recommendationRepository;
    private final BudgetAdjustmentRepository adjustmentRepository;
    private final com.poco.core.budget.infrastructure.client.AiAnalysisClient aiAnalysisClient;
    private final com.poco.core.category.domain.repository.MainCategoryRepository mainCategoryRepository;
    private final com.poco.core.account.domain.repository.PocoAccountRepository pocoAccountRepository;
    private final com.poco.core.distribution.application.service.BudgetDistributionService budgetDistributionService;

    /**
     * AI 분석 서버를 호출하여 개인화된 예산 추천안을 생성하고 DB에 저장합니다.
     */
    @Transactional
    public BudgetRecommendation createAiRecommendation(Long userId, String yearMonth) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        List<com.poco.core.budget.infrastructure.client.AiAnalysisClient.AiBudgetRecommendationItem> aiItems = null;

        // 1. AI 서버 추천 시도
        try {
            aiItems = aiAnalysisClient.recommendBudget(userId, yearMonth);
        } catch (Exception e) {
            log.warn("AI 예산 추천 실패 (폴백 사용) - userId: {}, reason: {}", userId, e.getMessage());
        }

        // 2. AI 실패 시 급여 기반 폴백 추천 생성
        if (aiItems == null || aiItems.isEmpty()) {
            long salary = user.getSalaryAmount() != null ? user.getSalaryAmount() : 3_000_000L;
            aiItems = List.of(
                new com.poco.core.budget.infrastructure.client.AiAnalysisClient.AiBudgetRecommendationItem(1L, "식비",       Math.round(salary * 0.30), null),
                new com.poco.core.budget.infrastructure.client.AiAnalysisClient.AiBudgetRecommendationItem(2L, "생활비",     Math.round(salary * 0.20), null),
                new com.poco.core.budget.infrastructure.client.AiAnalysisClient.AiBudgetRecommendationItem(3L, "교통",       Math.round(salary * 0.10), null),
                new com.poco.core.budget.infrastructure.client.AiAnalysisClient.AiBudgetRecommendationItem(4L, "주거/고정비", Math.round(salary * 0.15), null),
                new com.poco.core.budget.infrastructure.client.AiAnalysisClient.AiBudgetRecommendationItem(5L, "쇼핑/여가",  Math.round(salary * 0.10), null),
                new com.poco.core.budget.infrastructure.client.AiAnalysisClient.AiBudgetRecommendationItem(8L, "주거래",     Math.round(salary * 0.15), null)
            );
            log.info("급여({}) 기반 폴백 예산 추천 생성 완료 - userId: {}", salary, userId);
        }

        // 3. 추천 총액 계산
        java.math.BigDecimal totalAmount = aiItems.stream()
                .map(item -> java.math.BigDecimal.valueOf(item.getRecommendedAmount()))
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);

        // 4. 추천안 마스터 생성
        BudgetRecommendation recommendation = BudgetRecommendation.builder()
                .userId(userId)
                .yearMonth(yearMonth)
                .scope("initial")
                .recommendedTotalBudgetAmount(totalAmount)
                .build();

        // 5. 추천 항목(Items) 상세 생성 및 연동
        aiItems.forEach(item -> {
            com.poco.core.budget.domain.model.BudgetRecommendationItem recItem =
                com.poco.core.budget.domain.model.BudgetRecommendationItem.builder()
                    .mainCategoryId(item.getMainCategoryId())
                    .recommendedAmount(java.math.BigDecimal.valueOf(item.getRecommendedAmount()))
                    .accountId(item.getAccountId())   // AI가 자동 배정한 계좌 ID
                    .build();
            recommendation.addItem(recItem);
        });

        // 6. 온보딩 상태 변경
        user.updateOnboardingStatus(com.poco.core.auth.api.common.OnboardingStatus.BUDGET_PROPOSED);

        return recommendationRepository.save(recommendation);
    }

    /**
     * 사용자가 수동으로 조절한 예산 항목들을 추천안에 반영합니다. (전체 교체 방식)
     */
    @Transactional
    public BudgetRecommendation updateRecommendationItems(Long userId, Long recommendationId, List<Map<String, Object>> items) {
        BudgetRecommendation rec = recommendationRepository.findById(recommendationId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        if (!rec.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }

        // 기존 항목 제거 (CascadeType.ALL, orphanRemoval=true 설정에 의해 자동 삭제됨)
        rec.getItems().clear();

        // 새로운 수동 조절 항목들 추가
        items.forEach(item -> {
            Long categoryId = Long.valueOf(item.get("mainCategoryId").toString());
            // amount 또는 recommendedAmount 필드명 모두 허용
            Object amountObj = item.containsKey("recommendedAmount") ? item.get("recommendedAmount") : item.get("amount");
            BigDecimal amount = new BigDecimal(amountObj != null ? amountObj.toString() : "0");
            
            Long accountId = null;
            if (item.containsKey("accountId") && item.get("accountId") != null) {
                accountId = Long.valueOf(item.get("accountId").toString());
            }

            com.poco.core.budget.domain.model.BudgetRecommendationItem newItem = 
                com.poco.core.budget.domain.model.BudgetRecommendationItem.builder()
                    .mainCategoryId(categoryId)
                    .recommendedAmount(amount)
                    .accountId(accountId)
                    .build();
            rec.addItem(newItem);
        });

        return recommendationRepository.save(rec);
    }

    /**
     * 수동 조절이 완료된 추천안을 실제 예산(Budget)으로 최종 확정합니다.
     */
    @Transactional
    public void finalizeBudget(Long userId, Long recommendationId) {
        BudgetRecommendation rec = recommendationRepository.findById(recommendationId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        if (!rec.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }

        // 1. 기존 실제 예산 항목이 있다면 제거 (해당 월 기준 전체 교체)
        List<Budget> existing = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, rec.getYearMonth());
        if (!existing.isEmpty()) {
            budgetRepository.deleteAllInBatch(existing);
        }

        // 2. 추천안 상세 항목들을 실제 예산(Budget)으로 복사
        List<Budget> finalizedBudgets = new java.util.ArrayList<>();
        
        rec.getItems().forEach(item -> {
            // 예산 엔티티 생성
            finalizedBudgets.add(Budget.builder()
                    .userId(userId)
                    .budgetYearMonth(rec.getYearMonth())
                    .yearMonth(rec.getYearMonth())
                    .mainCategoryId(item.getMainCategoryId())
                    .targetAmount(item.getRecommendedAmount())
                    .build());
                    
            // 계좌 매핑 업데이트 (accountId가 존재하는 경우)
            if (item.getAccountId() != null) {
                pocoAccountRepository.findById(item.getAccountId()).ifPresent(account -> {
                    if (account.getUserId().equals(userId)) {
                        account.assignCategory(item.getMainCategoryId());
                        pocoAccountRepository.save(account);
                    }
                });
            }
        });
        
        budgetRepository.saveAll(finalizedBudgets);

        // 3. 온보딩 완료 처리
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
        user.updateOnboardingStatus(com.poco.core.auth.api.common.OnboardingStatus.COMPLETED);

        // 4. 초기 분배 이체 실행 (graceful: 실패해도 온보딩 완료에 영향 없음)
        triggerInitialDistribution(userId);
    }

    private void triggerInitialDistribution(Long userId) {
        try {
            budgetDistributionService.executeInitialDistribution(userId);
        } catch (Exception e) {
            log.warn("온보딩 초기 분배 이체 실패 (무시하고 진행) - userId: {}, reason: {}", userId, e.getMessage());
        }
    }


    public BudgetRecommendation getRecommendation(Long id) {
        return recommendationRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
    }

    public PaginationResponse<BudgetRecommendation> getRecommendations(Long userId, Pageable pageable) {
        // Pageable support for recommendations list
        List<BudgetRecommendation> all = recommendationRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), all.size());
        
        if (start > all.size()) {
            return PaginationResponse.from(new PageImpl<>(java.util.Collections.emptyList(), pageable, all.size()));
        }
        
        return PaginationResponse.from(new PageImpl<>(all.subList(start, end), pageable, all.size()));
    }

    @Transactional
    public BudgetAdjustment createAdjustment(Long userId, String yearMonth, String reasonType) {
        // TODO: AI 분석 서버로부터 재조정안 생성 로직 요청 필요
        BudgetAdjustment adjustment = BudgetAdjustment.builder()
                .userId(userId)
                .yearMonth(yearMonth)
                .reasonType(reasonType)
                .status(BudgetAdjustment.AdjustmentStatus.PROPOSED)
                .build();
        return adjustmentRepository.save(adjustment);
    }

    public BudgetAdjustment getAdjustment(Long id) {
        return adjustmentRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
    }

    public List<BudgetAdjustmentResponse> getAdjustments(Long userId, String yearMonth) {
        return adjustmentRepository.findAllByUserIdAndYearMonthOrderByCreatedAtDesc(userId, yearMonth).stream()
                .map(a -> BudgetAdjustmentResponse.builder()
                        .budgetAdjustmentId(a.getBudgetAdjustmentId())
                        .reasonType(a.getReasonType())
                        .status(a.getStatus().name())
                        .build())
                .collect(java.util.stream.Collectors.toList());
    }

    @Transactional
    public BudgetAdjustment updateAdjustmentStatus(Long userId, Long id, BudgetAdjustment.AdjustmentStatus status) {
        BudgetAdjustment adjustment = adjustmentRepository.findById(id)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
        
        if (!adjustment.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }

        // status update logic (Simplified)
        // adjustment.updateStatus(status); // Need to add this method or reflection
        // For now, assume a field update is possible if @Setter is there or use Builder
        BudgetAdjustment updated = BudgetAdjustment.builder()
                .budgetAdjustmentId(adjustment.getBudgetAdjustmentId())
                .userId(adjustment.getUserId())
                .yearMonth(adjustment.getYearMonth())
                .reasonType(adjustment.getReasonType())
                .status(status)
                .items(adjustment.getItems())
                .build();
        
        return adjustmentRepository.save(updated);
    }

    @Transactional
    public BudgetUpdateResponse setBudget(Long userId, String yearMonth, BudgetRequest request) {
        // 1. 사용자 급여 정보 업데이트
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
        user.updateInfo(null, request.getSalaryAmount(), request.getSalaryDay());
        userRepository.save(user);

        // 2. 기존 해당 월 예산 항목 삭제 (전체 교체)
        List<Budget> existing = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        if (!existing.isEmpty()) {
            budgetRepository.deleteAllInBatch(existing);
        }

        // 3. 신규 예산 항목 저장 및 계좌-카테고리 매핑 업데이트
        List<com.poco.core.budget.api.request.BudgetRequest.BudgetItemRequest> items = request.getBudgetItems();
        if (items != null) {
            List<Budget> newBudgets = new java.util.ArrayList<>();
            
            for (com.poco.core.budget.api.request.BudgetRequest.BudgetItemRequest item : items) {
                // 예산 엔티티 생성
                newBudgets.add(Budget.builder()
                        .userId(userId)
                        .budgetYearMonth(yearMonth)
                        .yearMonth(yearMonth)
                        .mainCategoryId(item.getMainCategoryId())
                        .targetAmount(item.getAllocatedAmount())
                        .build());
                        
                // 계좌 ID가 전달된 경우 해당 PocoAccount를 찾아 카테고리 매핑 업데이트
                if (item.getAccountId() != null) {
                    pocoAccountRepository.findById(item.getAccountId()).ifPresent(account -> {
                        if (account.getUserId().equals(userId)) {
                            account.assignCategory(item.getMainCategoryId());
                            pocoAccountRepository.save(account);
                        }
                    });
                }
            }
            budgetRepository.saveAll(newBudgets);
        }

        // 4. 온보딩 완료 처리 (아직 완료되지 않은 경우에만)
        //    COMPLETED가 이미 설정된 경우 재호출해도 안전 (terminal state)
        if (user.getOnboardingStatus() != com.poco.core.auth.api.common.OnboardingStatus.COMPLETED) {
            user.updateOnboardingStatus(com.poco.core.auth.api.common.OnboardingStatus.COMPLETED);
            userRepository.save(user);
        }

        return BudgetUpdateResponse.builder()
                .userId(userId)
                .yearMonth(yearMonth)
                .totalBudgetAmount(request.getTotalBudgetAmount())
                .updatedAt(java.time.LocalDateTime.now())
                .build();
    }

    public BudgetResponse getBudgetSummary(Long userId, String yearMonth) {
        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        BigDecimal totalAmount = budgets.stream()
                .map(Budget::getTargetAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<BudgetResponse.BudgetItemResponse> items = budgets.stream()
                .map(b -> BudgetResponse.BudgetItemResponse.builder()
                        .budgetItemId(b.getBudgetId())
                        .mainCategoryId(b.getMainCategoryId())
                        .allocatedAmount(b.getTargetAmount())
                        .build())
                .collect(java.util.stream.Collectors.toList());

        return BudgetResponse.builder()
                .userId(userId)
                .yearMonth(yearMonth)
                .totalBudgetAmount(totalAmount)
                .budgetItems(items)
                .build();
    }

    public PaginationResponse<BudgetItemResponse> getBudgetItems(Long userId, String yearMonth, Pageable pageable) {
        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        
        List<BudgetItemResponse> items = budgets.stream()
                .map(b -> {
                    BigDecimal spent = calculateSpentAmount(userId, b.getBudgetYearMonth(), b.getMainCategoryId());
                    return BudgetItemResponse.builder()
                            .budgetItemId(b.getBudgetId())
                            .mainCategoryId(b.getMainCategoryId())
                            .allocatedAmount(b.getTargetAmount())
                            .spentAmount(spent)
                            .build();
                })
                .collect(java.util.stream.Collectors.toList());

        // In-memory pagination
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), items.size());
        
        if (start > items.size()) {
            return PaginationResponse.from(new PageImpl<>(java.util.Collections.emptyList(), pageable, items.size()));
        }
        
        Page<BudgetItemResponse> page = new PageImpl<>(items.subList(start, end), pageable, items.size());
        return PaginationResponse.from(page);
    }

    public BudgetStatusSummaryResponse getBudgetStatusSummary(Long userId, String yearMonth) {
        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        BigDecimal totalBudget = budgets.stream().map(Budget::getTargetAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal spent = budgets.stream()
                .map(b -> calculateSpentAmount(userId, yearMonth, b.getMainCategoryId()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal remaining = totalBudget.subtract(spent);
        String riskLevel = spent.compareTo(totalBudget.multiply(new BigDecimal("0.9"))) > 0 ? "HIGH" : "NORMAL";

        // Top categories (sorted by spent amount)
        List<BudgetStatusSummaryResponse.TopCategoryBenefit> topCategories = budgets.stream()
                .map(b -> BudgetStatusSummaryResponse.TopCategoryBenefit.builder()
                        .mainCategoryId(b.getMainCategoryId())
                        .spentAmount(calculateSpentAmount(userId, yearMonth, b.getMainCategoryId()))
                        .build())
                .sorted((c1, c2) -> c2.getSpentAmount().compareTo(c1.getSpentAmount()))
                .limit(3)
                .collect(java.util.stream.Collectors.toList());

        return BudgetStatusSummaryResponse.builder()
                .yearMonth(yearMonth)
                .overspendingRiskLevel(riskLevel)
                .remainingAmount(remaining)
                .topCategories(topCategories)
                .build();
    }

    /**
     * 특정 카테고리에 대한 과거 N개월간의 지출 추이를 조회합니다.
     */
    public CategoryTrendResponse getCategoryTrend(Long userId, Long categoryId, int monthsCount) {
        String categoryName = mainCategoryRepository.findById(categoryId)
                .map(com.poco.core.category.domain.model.MainCategory::getCategoryName)
                .orElse("기타");

        List<CategoryTrendResponse.MonthTrend> trends = new java.util.ArrayList<>();
        java.time.LocalDate now = java.time.LocalDate.now();

        for (int i = 0; i < monthsCount; i++) {
            java.time.LocalDate targetDate = now.minusMonths(i);
            String targetYearMonth = targetDate.format(DateTimeFormatter.ofPattern("yyyyMM"));
            
            BigDecimal spent = calculateSpentAmount(userId, targetYearMonth, categoryId);
            
            trends.add(CategoryTrendResponse.MonthTrend.builder()
                    .yearMonth(targetYearMonth)
                    .spentAmount(spent)
                    .build());
        }

        // 최신순이 아닌 과거순으로 반환하려면 정렬 (프론트엔드 차트용)
        java.util.Collections.reverse(trends);

        return CategoryTrendResponse.builder()
                .mainCategoryId(categoryId)
                .categoryName(categoryName)
                .trends(trends)
                .build();
    }

    public BudgetComparisonResponse getBudgetComparison(Long userId, String yearMonth) {
        // Calculate current month
        List<Budget> currentBudgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        BigDecimal currentBudget = currentBudgets.stream().map(Budget::getTargetAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal currentSpent = currentBudgets.stream()
                .map(b -> calculateSpentAmount(userId, yearMonth, b.getMainCategoryId()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Calculate previous month (YYYYMM)
        int year = Integer.parseInt(yearMonth.substring(0, 4));
        int month = Integer.parseInt(yearMonth.substring(4, 6));
        month--;
        if (month == 0) {
            month = 12;
            year--;
        }
        String prevYearMonth = String.format("%04d%02d", year, month);

        List<Budget> prevBudgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, prevYearMonth);
        BigDecimal prevBudget = prevBudgets.stream().map(Budget::getTargetAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal prevSpent = prevBudgets.stream()
                .map(b -> calculateSpentAmount(userId, prevYearMonth, b.getMainCategoryId()))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return BudgetComparisonResponse.builder()
                .currentYearMonth(yearMonth)
                .currentSpentAmount(currentSpent)
                .currentTotalBudget(currentBudget)
                .previousYearMonth(prevYearMonth)
                .previousSpentAmount(prevSpent)
                .previousTotalBudget(prevBudget)
                .spendDifference(currentSpent.subtract(prevSpent))
                .build();
    }

    @Transactional
    public BudgetItemResponse updateBudgetItem(Long userId, Long budgetItemId, BigDecimal newAmount) {
        Budget budget = budgetRepository.findById(budgetItemId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));

        if (!budget.getUserId().equals(userId)) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }

        budget.updateTargetAmount(newAmount);
        budgetRepository.save(budget);

        BigDecimal spent = calculateSpentAmount(userId, budget.getBudgetYearMonth(), budget.getMainCategoryId());
        return BudgetItemResponse.builder()
                .budgetItemId(budget.getBudgetId())
                .mainCategoryId(budget.getMainCategoryId())
                .allocatedAmount(budget.getTargetAmount())
                .spentAmount(spent)
                .build();
    }

    private BigDecimal calculateSpentAmount(Long userId, String yearMonth, Long mainCategoryId) {
        java.time.LocalDate startDate = java.time.LocalDate.parse(yearMonth + "01", DateTimeFormatter.ofPattern("yyyyMMdd"));
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = startDate.withDayOfMonth(startDate.lengthOfMonth()).atTime(LocalTime.MAX);

        return transactionRepository.findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(userId, startDateTime, endDateTime).stream()
                .filter(tx -> tx.getMainCategoryId() != null && tx.getMainCategoryId().equals(mainCategoryId))
                .filter(tx -> !tx.getTransactionKind().contains("DEPOSIT"))
                .filter(Transaction::isReflectedInSpending)
                .map(Transaction::getTransactionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .abs();
    }

    public List<BudgetStatusResponse> getBudgetStatuses(Long userId, String yearMonth) {
        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);

        // STEP 2: 카테고리별 지출 합계를 단 1번 GROUP BY 쿼리로 조회 (N+1 제거)
        java.time.LocalDate startDate = java.time.LocalDate.parse(yearMonth + "01", DateTimeFormatter.ofPattern("yyyyMMdd"));
        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = startDate.withDayOfMonth(startDate.lengthOfMonth()).atTime(LocalTime.MAX);
        Map<Long, BigDecimal> spentByCategory = transactionRepository.sumSpentAmountGroupByCategory(userId, startDateTime, endDateTime);

        return budgets.stream()
                .map(b -> {
                    BigDecimal spent = spentByCategory.getOrDefault(b.getMainCategoryId(), BigDecimal.ZERO).abs();
                    String statusMessage = spent.compareTo(b.getTargetAmount()) > 0 ? "위험" :
                                         spent.compareTo(b.getTargetAmount().multiply(new BigDecimal("0.8"))) > 0 ? "주의" : "정상";

                    return BudgetStatusResponse.builder()
                            .mainCategoryId(b.getMainCategoryId())
                            .totalBudgetAmount(b.getTargetAmount())
                            .currentSpentAmount(spent)
                            .remainingAmount(b.getTargetAmount().subtract(spent))
                            .statusMessage(statusMessage)
                            .build();
                })
                .collect(java.util.stream.Collectors.toList());
    }
}

