package com.poco.core.budget.application.service;

import com.poco.core.budget.api.request.BudgetRequest;
import com.poco.core.budget.api.response.BudgetStatusResponse;
import com.poco.core.budget.domain.model.Budget;
import com.poco.core.budget.domain.repository.BudgetRepository;
import com.poco.core.global.exception.BaseException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;

    @Transactional
    public void setBudget(Long userId, BudgetRequest request) {
        Optional<Budget> existing = budgetRepository.findByUserIdAndBudgetYearMonthAndMainCategoryId(
                userId, request.getBudgetYearMonth(), request.getMainCategoryId());
        
        if (existing.isPresent()) {
            existing.get().updateTargetAmount(request.getTotalAmount());
        } else {
            Budget budget = Budget.builder()
                    .userId(userId)
                    .budgetYearMonth(request.getBudgetYearMonth())
                    .mainCategoryId(request.getMainCategoryId())
                    .targetAmount(request.getTotalAmount())
                    .build();
            budgetRepository.save(budget);
        }
    }

    public List<BudgetStatusResponse> getBudgetStatuses(Long userId, String yearMonth) {
        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        
        return budgets.stream()
                .map(b -> calculateStatus(userId, b))
                .collect(java.util.stream.Collectors.toList());
    }

    private BudgetStatusResponse calculateStatus(Long userId, Budget budget) {
        // 해당 카테고리의 거래 내역 합계 계산
        BigDecimal currentSpent = transactionRepository.findAllByUserId(userId).stream()
                .filter(tx -> tx.getTransactionAt().toString().replace("-", "").startsWith(budget.getBudgetYearMonth()))
                .filter(tx -> tx.getMainCategoryId() != null && tx.getMainCategoryId().equals(budget.getMainCategoryId()))
                .filter(Transaction::isReflectedInSpending)
                .map(Transaction::getTransactionAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .abs();

        BigDecimal remaining = budget.getTargetAmount().subtract(currentSpent);
        Double percentage = budget.getTargetAmount().compareTo(BigDecimal.ZERO) > 0 ?
                currentSpent.divide(budget.getTargetAmount(), 4, java.math.RoundingMode.HALF_UP).doubleValue() * 100 : 0.0;

        String statusMessage = percentage > 90 ? "위험" : (percentage > 70 ? "주의" : "적절");

        return BudgetStatusResponse.builder()
                .budgetYearMonth(budget.getBudgetYearMonth())
                .mainCategoryId(budget.getMainCategoryId())
                .totalBudgetAmount(budget.getTargetAmount())
                .currentSpentAmount(currentSpent)
                .remainingAmount(remaining)
                .spentPercentage(percentage)
                .statusMessage(statusMessage)
                .build();
    }
}
