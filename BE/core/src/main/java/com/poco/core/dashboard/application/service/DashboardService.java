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
        // 0. 연월 설정
        String targetMonth = (yearMonth != null) ? yearMonth : LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMM"));

        // 1. 예산 및 지출 정보 조회
        List<BudgetStatusResponse> budgetStatuses = budgetService.getBudgetStatuses(userId, targetMonth);
        
        Long spentAmount = budgetStatuses.stream()
                .mapToLong(s -> s.getCurrentSpentAmount().longValue())
                .sum();
        
        Long budgetAmount = budgetStatuses.stream()
                .mapToLong(s -> s.getTotalBudgetAmount().longValue())
                .sum();
        
        Long remainingAmount = budgetAmount - spentAmount;

        // 2. 현재 위험도 산출 (급여일 기준 시점 기반 분석)
        // TODO: AI 분석 서버를 통해 보다 정교한 소비 패턴 및 예측 기반 위험도를 수신하도록 확장 가능
        String overspendingRiskLevel = calculateRiskLevel(userRepository.findById(userId).orElse(null), budgetAmount, spentAmount);
        
        // 개별 카테고리 중 이미 위험 상태가 있다면 전체 상태도 위험으로 처리 (Fallback)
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

        // 5. 예산 칩 (TOP 4) 추출 및 색상 할당

        List<DashboardResponse.BudgetChipInfo> budgetChips = new java.util.ArrayList<>();
        List<PocoAccount> allUserAccounts = pocoAccountRepository.findAllByUserId(userId);
        
        // 지출액 순으로 정렬하여 상위 4개 추출
        List<BudgetStatusResponse> sortedStatuses = budgetStatuses.stream()
                .sorted(Comparator.comparing(BudgetStatusResponse::getCurrentSpentAmount).reversed())
                .collect(Collectors.toList());

        for (int i = 0; i < Math.min(sortedStatuses.size(), 4); i++) {
            BudgetStatusResponse status = sortedStatuses.get(i);
            String categoryName = mainCategoryRepository.findById(status.getMainCategoryId())
                    .map(com.poco.core.category.domain.model.MainCategory::getCategoryName)
                    .orElse("기타");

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

        // 6. 사용자 온보딩 상태 확인 (라우팅용)
        String onboardingStatus = userRepository.findById(userId)
                .map(u -> u.getOnboardingStatus().name())
                .orElse("NONE");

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
     * < 70%  → NORMAL  (#51CF66 초록)
     * 70~90% → CAUTION (#FCC419 주황)
     * ≥ 90%  → DANGER  (#FF6B6B 빨강)
     */
    private String resolveChipColor(java.math.BigDecimal spent, java.math.BigDecimal budget) {
        if (budget == null || budget.compareTo(java.math.BigDecimal.ZERO) == 0) return "#51CF66";
        double ratio = spent.divide(budget, 4, java.math.RoundingMode.HALF_UP).doubleValue();
        if (ratio >= 0.9) return "#FF6B6B";  // DANGER
        if (ratio >= 0.7) return "#FCC419";  // CAUTION
        return "#51CF66";                     // NORMAL
    }
}
