package com.poco.core.dashboard.application.service;

import com.poco.core.account.api.response.AccountResponse;
import com.poco.core.account.application.service.AccountService;
import com.poco.core.budget.api.response.BudgetStatusResponse;
import com.poco.core.budget.application.service.BudgetService;
import com.poco.core.dashboard.api.response.DashboardResponse;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;
import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;


@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class DashboardService {

    private final AccountService accountService;
    private final PocoAccountRepository pocoAccountRepository;
    private final BudgetService budgetService;
    private final com.poco.core.transaction.application.service.TransactionService transactionService;
    private final UserRepository userRepository;
    private final MainCategoryRepository mainCategoryRepository;

    public DashboardResponse getDashboardSummary(Long userId, String yearMonth) {
        // 0. 연월 설정 + 사용자 1회 로드 (중복 제거)
        String targetMonth = (yearMonth != null) ? yearMonth : LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMM"));
        com.poco.core.auth.domain.model.User user = userRepository.findById(userId).orElse(null);

        // 1. 예산 및 지출 정보 조회
        List<BudgetStatusResponse> budgetStatuses = budgetService.getBudgetStatuses(userId, targetMonth);
        
        Long spentAmount = budgetStatuses.stream()
                .mapToLong(s -> s.getCurrentSpentAmount().longValue())
                .sum();
        
        Long budgetAmount = budgetStatuses.stream()
                .mapToLong(s -> s.getTotalBudgetAmount().longValue())
                .sum();
        
        Long remainingAmount = budgetAmount - spentAmount;

        // 2. 현재 위험도 산출
        String overspendingRiskLevel = calculateRiskLevel(user, budgetAmount, spentAmount);
        
        if (!"DANGER".equals(overspendingRiskLevel) && budgetStatuses.stream().anyMatch(s -> "위험".equals(s.getStatusMessage()))) {
            overspendingRiskLevel = "DANGER";
        }

        // 3. 최근 거래 목록 조회
        List<DashboardResponse.RecentTransactionInfo> recentTransactions = transactionService.getRecentTransactions(userId, 5).stream()
                .map(tx -> DashboardResponse.RecentTransactionInfo.builder()
                        .transactionId(tx.getTransactionId())
                        .merchantName(tx.getMerchantName())
                        .transactionAmount(tx.getTransactionAmount().longValue())
                        .build())
                .collect(Collectors.toList());

        // 4. 주거래 계좌 정보 조회
        AccountResponse mainAccount = accountService.getAccounts(userId).stream()
                .filter(AccountResponse::isMain)
                .findFirst()
                .orElse(null);

        DashboardResponse.MainAccountInfo mainAccountInfo = null;
        if (mainAccount != null) {
            mainAccountInfo = DashboardResponse.MainAccountInfo.builder()
                    .accountId(mainAccount.getId())
                    .accountNo(mainAccount.getAccountNo())
                    .bankName(mainAccount.getBankName())
                    .balance(mainAccount.getAccountBalance() != null ? mainAccount.getAccountBalance().longValue() : 0L)
                    .build();
        }

        // 5. 예산 칩 (TOP 4) — 카테고리 N+1 제거: 한 번에 배치 조회 후 Map 캐시
        List<BudgetStatusResponse> sortedStatuses = budgetStatuses.stream()
                .sorted(Comparator.comparing(BudgetStatusResponse::getCurrentSpentAmount).reversed())
                .collect(Collectors.toList());

        List<BudgetStatusResponse> top4 = sortedStatuses.subList(0, Math.min(sortedStatuses.size(), 4));

        // 카테고리 ID 목록으로 배치 조회
        List<Long> categoryIds = top4.stream()
                .map(BudgetStatusResponse::getMainCategoryId)
                .collect(Collectors.toList());
        java.util.Map<Long, String> categoryNameMap = mainCategoryRepository.findAllById(categoryIds).stream()
                .collect(Collectors.toMap(
                        com.poco.core.category.domain.model.MainCategory::getMainCategoryId,
                        com.poco.core.category.domain.model.MainCategory::getCategoryName
                ));

        List<PocoAccount> allUserAccounts = pocoAccountRepository.findAllByUserId(userId);

        List<DashboardResponse.BudgetChipInfo> budgetChips = new java.util.ArrayList<>();
        for (BudgetStatusResponse status : top4) {
            String categoryName = categoryNameMap.getOrDefault(status.getMainCategoryId(), "기타");

            PocoAccount categoryAccount = allUserAccounts.stream()
                    .filter(a -> status.getMainCategoryId().equals(a.getMainCategoryId()))
                    .findFirst()
                    .orElse(null);

            budgetChips.add(DashboardResponse.BudgetChipInfo.builder()
                    .categoryId(status.getMainCategoryId())
                    .categoryName(categoryName)
                    .spentAmount(status.getCurrentSpentAmount().longValue())
                    .budgetAmount(status.getTotalBudgetAmount().longValue())
                    .color(resolveChipColor(status.getCurrentSpentAmount(), status.getTotalBudgetAmount()))
                    .accountId(categoryAccount != null ? categoryAccount.getAccountId() : null)
                    .accountNo(categoryAccount != null ? categoryAccount.getAccountNo() : null)
                    .bankName(categoryAccount != null ? categoryAccount.getBankName() : null)
                    .build());
        }

        // 6. 온보딩 상태 (재사용)
        String onboardingStatus = user != null ? user.getOnboardingStatus().name() : "NONE";

        return DashboardResponse.builder()
                .currentMonthSpentAmount(spentAmount)
                .currentMonthBudgetAmount(budgetAmount)
                .remainingAmount(remainingAmount)
                .overspendingRiskLevel(overspendingRiskLevel)
                .onboardingStatus(onboardingStatus)
                .mainAccount(mainAccountInfo)
                .budgetChips(budgetChips)
                .recentTransactions(recentTransactions)
                .build();
    }


    /**
     * 급여일과 현재 시점을 고려하여 비례적 지출 위험도를 계산합니다.
     */
    private String calculateRiskLevel(com.poco.core.auth.domain.model.User user, Long totalBudget, Long actualSpent) {
        if (user == null || user.getSalaryDay() == null || totalBudget <= 0) {
            return "NORMAL";
        }

        java.time.LocalDate now = java.time.LocalDate.now();
        int salaryDay = user.getSalaryDay();
        
        // 주기의 시작일(최근 급여일) 계산
        java.time.LocalDate cycleStart;
        if (now.getDayOfMonth() >= salaryDay) {
            cycleStart = now.withDayOfMonth(salaryDay);
        } else {
            cycleStart = now.minusMonths(1).withDayOfMonth(Math.min(salaryDay, now.minusMonths(1).lengthOfMonth()));
        }

        // 경과 일수 계산 (당일 포함)
        long daysPassed = java.time.temporal.ChronoUnit.DAYS.between(cycleStart, now) + 1;
        
        // 현재 시점의 기대 지출액 (전체 예산 / 30일 기준 비례 배분)
        double targetSpending = (totalBudget / 30.0) * daysPassed;

        // 실제 지출액과 기대 지출액 비교 (가중치 적용)
        if (actualSpent > targetSpending * 1.2) { // 20% 초과 시 위험
            return "DANGER";
        } else if (actualSpent > targetSpending * 1.0) { // 기대치 초과 시 주의
            return "CAUTION";
        }
        
        return "NORMAL";
    }

    /**
     * 카테고리 소진율에 따라 경고 색상을 반환합니다.
     * < 50%  → NORMAL  (#51CF66 초록)
     * 50~90% → CAUTION (#FCC419 주황)
     * ≥ 90%  → DANGER  (#FF6B6B 빨강)
     */
    private String resolveChipColor(java.math.BigDecimal spent, java.math.BigDecimal budget) {
        if (budget == null || budget.compareTo(java.math.BigDecimal.ZERO) == 0) return "#51CF66";
        double ratio = spent.divide(budget, 4, java.math.RoundingMode.HALF_UP).doubleValue();
        if (ratio >= 0.9) return "#FF6B6B";  // DANGER
        if (ratio >= 0.5) return "#FCC419";   // CAUTION (50% 이상)
        return "#51CF66";                     // NORMAL
    }
}
