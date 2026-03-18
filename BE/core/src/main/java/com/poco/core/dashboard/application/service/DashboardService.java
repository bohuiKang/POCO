package com.poco.core.dashboard.application.service;

import com.poco.core.account.api.response.AccountResponse;
import com.poco.core.account.application.service.AccountService;
import com.poco.core.budget.api.response.BudgetStatusResponse;
import com.poco.core.budget.application.service.BudgetService;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import com.poco.core.dashboard.api.response.DashboardResponse;
import com.poco.core.notification.application.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class DashboardService {

    private final AccountService accountService;
    private final BudgetService budgetService;
    private final NotificationService notificationService;
    private final MainCategoryRepository mainCategoryRepository;

    public DashboardResponse getDashboardSummary(Long userId, String yearMonth) {
        // 0. 연월 설정
        String targetMonth = (yearMonth != null) ? yearMonth : LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMM"));

        // 1. 주거래 계좌 정보 조회
        List<AccountResponse> accounts = accountService.getAccounts(userId);
        DashboardResponse.PrimaryAccountInfo primaryAccount = null;
        
        if (!accounts.isEmpty()) {
            AccountResponse topAccount = accounts.stream()
                    .max(Comparator.comparing(AccountResponse::getAccountBalance))
                    .orElse(accounts.get(0));
            
            primaryAccount = DashboardResponse.PrimaryAccountInfo.builder()
                    .accountId(topAccount.getAccountId())
                    .accountName(topAccount.getAccountName())
                    .balance(topAccount.getAccountBalance().longValue())
                    .build();
        }

        // 2. 예산 칩 정보 조회
        List<BudgetStatusResponse> budgetStatuses = budgetService.getBudgetStatuses(userId, targetMonth);
        List<DashboardResponse.BudgetChipInfo> budgetChips = budgetStatuses.stream()
                .map(status -> DashboardResponse.BudgetChipInfo.builder()
                        .mainCategoryId(status.getMainCategoryId())
                        .categoryName(mainCategoryRepository.findById(status.getMainCategoryId())
                                .map(c -> c.getCategoryName())
                                .orElse("기타"))
                        .targetAmount(status.getTotalBudgetAmount().longValue())
                        .spentAmount(status.getCurrentSpentAmount().longValue())
                        .remainingAmount(status.getRemainingAmount().longValue())
                        .build())
                .collect(Collectors.toList());

        // 3. 현재 위험도 산출
        String currentRiskLevel = "NORMAL";
        if (budgetStatuses.stream().anyMatch(s -> "위험".equals(s.getStatusMessage()))) {
            currentRiskLevel = "DANGER";
        } else if (budgetStatuses.stream().anyMatch(s -> "주의".equals(s.getStatusMessage()))) {
            currentRiskLevel = "CAUTION";
        }

        // 4. 최근 알림 목록 조회
        List<DashboardResponse.NotificationInfo> latestNotifications = notificationService.getRecentNotifications(userId, 3).stream()
                .map(n -> DashboardResponse.NotificationInfo.builder()
                        .notificationId(n.getNotificationId())
                        .title(n.getMessage()) // 023 스펙상 title에 message를 매핑
                        .isRead(n.isRead())
                        .build())
                .collect(Collectors.toList());

        return DashboardResponse.builder()
                .primaryAccount(primaryAccount)
                .budgetChips(budgetChips)
                .currentRiskLevel(currentRiskLevel)
                .latestNotifications(latestNotifications)
                .build();
    }
}
