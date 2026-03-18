package com.poco.core.budget.application.service;

import com.poco.core.budget.api.response.BudgetAdjustmentResponse;
import com.poco.core.budget.domain.model.BudgetAdjustment;
import com.poco.core.budget.domain.repository.BudgetAdjustmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BudgetAdjustmentService {

    private final BudgetAdjustmentRepository budgetAdjustmentRepository;

    public List<BudgetAdjustmentResponse> getAdjustments(Long userId, String yearMonth) {
        return budgetAdjustmentRepository.findAllByUserIdAndYearMonthOrderByCreatedAtDesc(userId, yearMonth).stream()
                .map(a -> BudgetAdjustmentResponse.builder()
                        .budgetAdjustmentId(a.getBudgetAdjustmentId())
                        .reasonType(a.getReasonType())
                        .status(a.getStatus().name())
                        .build())
                .collect(Collectors.toList());
    }
}
