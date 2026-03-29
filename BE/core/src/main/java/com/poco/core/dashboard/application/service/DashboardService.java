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
    private final com.poco.core.distribution.domain.repository.BudgetDistributionProposalRepository proposalRepository;

    public DashboardResponse getDashboardSummary(Long userId, String yearMonth) {
        String targetMonth = (yearMonth != null) ? yearMonth : LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMM"));
        com.poco.core.auth.domain.model.User user = userRepository.findById(userId).orElse(null);

        LocalDateTime startDate;
        LocalDateTime cycleEndDate;

        if (yearMonth == null) {
            java.util.Optional<com.poco.core.distribution.domain.model.BudgetDistributionProposal> latestRegularProposal =
                proposalRepository.findTopByUserIdAndStatusAndTypeOrderByCreatedAtDesc(userId, "CONFIRMED", "REGULAR");

            if (latestRegularProposal.isPresent()) {
                com.poco.core.distribution.domain.model.BudgetDistributionProposal p = latestRegularProposal.get();
                targetMonth = p.getYearMonth();
                startDate = p.getConfirmedAt() != null ? p.getConfirmedAt() : p.getCreatedAt();
            } else {
                java.util.Optional<com.poco.core.distribution.domain.model.BudgetDistributionProposal> initialProposal =
                    proposalRepository.findTopByUserIdAndStatusAndTypeOrderByCreatedAtDesc(userId, "CONFIRMED", "INITIAL");
                
                LocalDateTime refDate = initialProposal.isPresent() ? initialProposal.get().getCreatedAt() : LocalDateTime.now();
                int salaryDay = user != null && user.getSalaryDay() != null ? user.getSalaryDay() : 1;
                
                if (refDate.getDayOfMonth() < salaryDay) {
                    startDate = refDate.minusMonths(1).withDayOfMonth(Math.min(salaryDay, refDate.minusMonths(1).toLocalDate().lengthOfMonth())).with(java.time.LocalTime.MIN);
                } else {
                    startDate = refDate.withDayOfMonth(Math.min(salaryDay, refDate.toLocalDate().lengthOfMonth())).with(java.time.LocalTime.MIN);
                }
            }
            cycleEndDate = startDate.plusMonths(1);
        } else {
            java.util.Optional<com.poco.core.distribution.domain.model.BudgetDistributionProposal> monthProposal =
                proposalRepository.findTopByUserIdAndYearMonthAndStatusAndType(userId, targetMonth, "CONFIRMED", "REGULAR");
            
            if (monthProposal.isPresent()) {
                com.poco.core.distribution.domain.model.BudgetDistributionProposal p = monthProposal.get();
                startDate = p.getConfirmedAt() != null ? p.getConfirmedAt() : p.getCreatedAt();
                
                java.util.Optional<com.poco.core.distribution.domain.model.BudgetDistributionProposal> nextProposal =
                    proposalRepository.findTopByUserIdAndStatusAndTypeAndConfirmedAtGreaterThanOrderByConfirmedAtAsc(
                            userId, "CONFIRMED", "REGULAR", startDate);
                if (nextProposal.isPresent()) {
                    cycleEndDate = nextProposal.get().getConfirmedAt() != null ? nextProposal.get().getConfirmedAt() : nextProposal.get().getCreatedAt();
                } else {
                    cycleEndDate = startDate.plusMonths(1);
                }
            } else {
                java.time.LocalDate sd = java.time.LocalDate.parse(targetMonth + "01", DateTimeFormatter.ofPattern("yyyyMMdd"));
                startDate = sd.atStartOfDay();
                cycleEndDate = sd.withDayOfMonth(sd.lengthOfMonth()).atTime(java.time.LocalTime.MAX);
            }
        }

        LocalDateTime queryEndDate = (yearMonth == null) ? LocalDateTime.now() : cycleEndDate;

        List<BudgetStatusResponse> budgetStatuses = budgetService.getBudgetStatuses(userId, targetMonth, startDate, queryEndDate);
        
        Long spentAmount = budgetStatuses.stream().mapToLong(s -> s.getCurrentSpentAmount().longValue()).sum();
        Long budgetAmount = budgetStatuses.stream().mapToLong(s -> s.getTotalBudgetAmount().longValue()).sum();
        Long remainingAmount = budgetAmount - spentAmount;

        String overspendingRiskLevel = calculateRiskLevel(budgetAmount, spentAmount, startDate, cycleEndDate);
        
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


    private String calculateRiskLevel(Long totalBudget, Long actualSpent, LocalDateTime startDate, LocalDateTime cycleEndDate) {
        if (totalBudget <= 0) {
            return "NORMAL";
        }

        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        if (now.isAfter(cycleEndDate)) now = cycleEndDate;

        long totalSeconds = java.time.Duration.between(startDate, cycleEndDate).getSeconds();
        if (totalSeconds <= 0) totalSeconds = 1;

        long passedSeconds = java.time.Duration.between(startDate, now).getSeconds();
        if (passedSeconds < 0) passedSeconds = 0;

        double expectedSpending = (totalBudget * (double) passedSeconds) / totalSeconds;

        if (actualSpent > expectedSpending * 1.2) {
            return "DANGER";
        } else if (actualSpent > expectedSpending) {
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
