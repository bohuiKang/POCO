package com.poco.core.dashboard.api.response;

import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class DashboardResponse {
    private PrimaryAccountInfo primaryAccount;
    private List<BudgetChipInfo> budgetChips;
    private String currentRiskLevel;
    private List<NotificationInfo> latestNotifications;

    @Getter
    @Builder
    public static class PrimaryAccountInfo {
        private Long accountId;
        private String accountName;
        private Long balance;
    }

    @Getter
    @Builder
    public static class BudgetChipInfo {
        private Long mainCategoryId;
        private String categoryName;
        private Long targetAmount;
        private Long spentAmount;
        private Long remainingAmount;
    }

    @Getter
    @Builder
    public static class NotificationInfo {
        private Long notificationId;
        private String title;
        private boolean isRead;
    }
}
