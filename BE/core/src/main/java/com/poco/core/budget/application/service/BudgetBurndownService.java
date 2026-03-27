package com.poco.core.budget.application.service;

import com.poco.core.budget.infrastructure.client.AiBurndownClient;
import com.poco.core.budget.infrastructure.client.AiBurndownClient.AiBurndownResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class BudgetBurndownService {

    private final AiBurndownClient aiBurndownClient;

    public AiBurndownResponse predictBurndown(Long userId, String yearMonth) {
        log.info("예산 소진 예측 시작 - userId: {}, yearMonth: {}", userId, yearMonth);
        return aiBurndownClient.predictBurndown(userId, yearMonth);
    }
}
