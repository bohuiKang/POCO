package com.poco.core.dashboard.api.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class DashboardResponse {
    private Long currentMonthSpentAmount;
    private Long currentMonthBudgetAmount;
    private Long remainingAmount;
    private String overspendingRiskLevel;
    private String onboardingStatus; // 추가: 프론트엔드 라우팅 대응용
    private MainAccountInfo mainAccount; // 추가: 상단 큰 카드용
    private List<BudgetChipInfo> budgetChips; // 추가: 중간 4개 칩용
    private List<RecentTransactionInfo> recentTransactions;

    @Getter
    @Builder
    public static class MainAccountInfo {
        private Long accountId;
        private String accountNo;
        private String bankName;
        private Long balance;
    }

    @Getter
    @Builder
    public static class BudgetChipInfo {
        private Long categoryId;
        private String categoryName;
        private Long spentAmount;
        private Long budgetAmount;
        private String color; // 예: "#FF5733"
        private Long accountId;
        private String accountNo;
        private String bankName;
    }

    @Getter
    @Builder
    public static class RecentTransactionInfo {
        private Long transactionId;
        private String merchantName;
        private Long transactionAmount;
    }
}
