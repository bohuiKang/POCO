package com.poco.core.distribution.application.service;

import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.distribution.domain.model.BudgetDistributionProposal;
import com.poco.core.distribution.domain.model.BudgetDistributionProposalItem;
import com.poco.core.distribution.domain.repository.BudgetDistributionProposalRepository;
import com.poco.core.distribution.infrastructure.client.FinTransferClient;
import com.poco.core.notification.domain.model.Notification;
import com.poco.core.notification.domain.repository.NotificationRepository;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import com.poco.core.budget.domain.model.Budget;
import com.poco.core.budget.domain.repository.BudgetRepository;
import com.poco.core.category.domain.model.MainCategory;
import com.poco.core.category.domain.repository.MainCategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class BudgetDistributionService {

    private final UserRepository userRepository;
    private final PocoAccountRepository pocoAccountRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetDistributionProposalRepository proposalRepository;
    private final FinTransferClient finTransferClient;
    private final NotificationRepository notificationRepository;
    private final BudgetRepository budgetRepository;
    private final MainCategoryRepository mainCategoryRepository;

    /**
     * 월급 입금 감지 시 호출 — 제안 생성 + 알림 발송
     * 최초 마이데이터 sync(isFirst=true)일 때는 제안하지 않음
     */
    @Transactional
    public void tryCreateProposal(Long userId, boolean isFirstSync) {
        if (isFirstSync) return;

        User user = userRepository.findById(userId).orElse(null);
        if (user == null || user.getSalaryAmount() == null || user.getSalaryDay() == null) return;

        String yearMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));

        // 이미 이번 달 PENDING 또는 CONFIRMED 제안이 있으면 Skip
        if (proposalRepository.existsByUserIdAndYearMonthAndStatus(userId, yearMonth, "PENDING") ||
            proposalRepository.existsByUserIdAndYearMonthAndStatus(userId, yearMonth, "CONFIRMED")) {
            return;
        }

        // 최근 입금 중 월급으로 추정되는 항목 탐색
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        boolean hasSalary = transactionRepository
                .findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(userId, monthStart, LocalDateTime.now())
                .stream()
                .anyMatch(tx -> isSalaryDeposit(tx, user));

        if (!hasSalary) return;

        // 제안 생성
        BudgetDistributionProposal proposal = createProposal(userId, user, yearMonth);
        if (proposal.getItems().isEmpty()) return;

        proposalRepository.save(proposal);

        // 알림 발송
        notificationRepository.save(Notification.builder()
                .userId(userId)
                .title("💰 월급이 입금됐어요!")
                .message("예산을 계좌별로 분배할까요? 알림을 눌러 확인하세요.")
                .type("BUDGET_DISTRIBUTION")
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build());
    }

    /**
     * 카테고리 매핑 기반 분배 제안 생성 (Option B 적용)
     */
    private BudgetDistributionProposal createProposal(Long userId, User user, String yearMonth) {
        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId);
        Optional<PocoAccount> mainOpt = accounts.stream().filter(a -> Boolean.TRUE.equals(a.getIsPrimary())).findFirst();
        
        if (mainOpt.isEmpty() || accounts.size() < 2) {
            return BudgetDistributionProposal.builder()
                    .userId(userId).yearMonth(yearMonth)
                    .salaryAmount(BigDecimal.valueOf(user.getSalaryAmount()))
                    .build();
        }
        
        PocoAccount mainAccount = mainOpt.get();
        BigDecimal salary = BigDecimal.valueOf(user.getSalaryAmount());
        
        // 1. 이번 달 예산 목록 및 카테고리 정보 조회
        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        List<MainCategory> categories = mainCategoryRepository.findAll();
        
        // 2. 가용 잔액 산정
        BigDecimal available = mainAccount.getAccountBalance() != null
                ? mainAccount.getAccountBalance()
                : BigDecimal.ZERO;
        BigDecimal distributeMax = salary.min(available);
        BigDecimal currentDistributed = BigDecimal.ZERO;

        List<BudgetDistributionProposalItem> items = new ArrayList<>();
        
        // 3. 각 계좌별로 할당된 예산(mainCategoryId 비교) 매칭
        for (PocoAccount target : accounts) {
            // 주거래 계좌에게 스스로 이체할 필요 없음
            if (target.getAccountId().equals(mainAccount.getAccountId())) continue;
            
            Long categoryId = target.getMainCategoryId();
            if (categoryId == null) continue;
            
            // 해당 통장에 매핑된 카테고리의 예산 추출
            Optional<Budget> matchedBudgetOpt = budgets.stream()
                .filter(b -> b.getMainCategoryId().equals(categoryId))
                .findFirst();
                
            if (matchedBudgetOpt.isEmpty()) continue;
            
            BigDecimal amount = matchedBudgetOpt.get().getTargetAmount();
            if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) continue;
            
            // 잔액 초과 방지 (최대 distributeMax 까지만 분배)
            if (currentDistributed.add(amount).compareTo(distributeMax) > 0) {
                amount = distributeMax.subtract(currentDistributed);
                if (amount.compareTo(BigDecimal.ZERO) <= 0) break;
            }
            
            String categoryName = categories.stream()
                .filter(c -> c.getMainCategoryId().equals(categoryId))
                .map(MainCategory::getCategoryName)
                .findFirst()
                .orElse("기타");

            items.add(BudgetDistributionProposalItem.builder()
                    .accountNo(target.getAccountNo())
                    .accountName(target.getAccountName())
                    .bankName(target.getBankName())
                    .amount(amount)
                    .categoryLabel(categoryName)
                    .build());
                    
            currentDistributed = currentDistributed.add(amount);
        }

        BudgetDistributionProposal proposal = BudgetDistributionProposal.builder()
                .userId(userId)
                .yearMonth(yearMonth)
                .salaryAmount(salary)
                .build();
                
        items.forEach(item -> {
            item = BudgetDistributionProposalItem.builder()
                    .proposal(proposal)
                    .accountNo(item.getAccountNo())
                    .accountName(item.getAccountName())
                    .bankName(item.getBankName())
                    .amount(item.getAmount())
                    .categoryLabel(item.getCategoryLabel())
                    .build();
            proposal.getItems().add(item);
        });

        return proposal;
    }

    /**
     * 사용자 확인 → 이체 실행
     */
    @Transactional
    public void confirm(Long userId, Long proposalId) {
        BudgetDistributionProposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new IllegalArgumentException("제안을 찾을 수 없습니다."));

        if (!proposal.getUserId().equals(userId)) throw new IllegalArgumentException("권한 없음");
        if (!"PENDING".equals(proposal.getStatus())) throw new IllegalStateException("이미 처리된 제안입니다.");

        // 주거래 계좌 번호 조회
        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId);
        PocoAccount main = accounts.stream().filter(PocoAccount::getIsPrimary)
                .findFirst().orElseThrow(() -> new IllegalStateException("주거래 계좌가 없습니다."));

        for (BudgetDistributionProposalItem item : proposal.getItems()) {
            try {
                finTransferClient.transfer(
                        main.getAccountNo(),
                        item.getAccountNo(),
                        item.getAmount(),
                        "POCO 예산분배 - " + item.getCategoryLabel()
                );
            } catch (Exception e) {
                // 실패해도 나머지 이체는 계속 진행
            }
        }

        proposal.confirm();
    }

    /**
     * 온보딩 완료 시 즉시 초기 예산 분배 이체 실행
     * - 이미 이번 달 CONFIRMED 제안이 있으면 skip (중복 방지)
     * - 주거래 계좌 없음 / 서브 계좌 없음 / 잔액 부족 / fin 서버 오류 등은 graceful하게 처리
     */
    @Transactional
    public void executeInitialDistribution(Long userId) {
        String yearMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));

        // 이미 이번 달 CONFIRMED 제안 있으면 skip
        if (proposalRepository.existsByUserIdAndYearMonthAndStatus(userId, yearMonth, "CONFIRMED")) {
            log.info("Initial distribution skipped — already CONFIRMED for userId: {}, yearMonth: {}", userId, yearMonth);
            return;
        }

        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            log.warn("Initial distribution skipped — user not found: {}", userId);
            return;
        }

        // 제안 생성
        BudgetDistributionProposal proposal;
        try {
            proposal = createProposal(userId, user, yearMonth);
        } catch (Exception e) {
            log.warn("Initial distribution: createProposal failed for userId: {}. reason: {}", userId, e.getMessage());
            return;
        }

        if (proposal.getItems() == null || proposal.getItems().isEmpty()) {
            log.info("Initial distribution skipped — no items to transfer for userId: {}", userId);
            return;
        }

        proposalRepository.save(proposal);

        // 주거래 계좌 조회
        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId);
        Optional<PocoAccount> mainOpt = accounts.stream().filter(a -> Boolean.TRUE.equals(a.getIsPrimary())).findFirst();
        if (mainOpt.isEmpty()) {
            log.warn("Initial distribution skipped — no primary account for userId: {}", userId);
            proposal.cancel();
            return;
        }
        PocoAccount main = mainOpt.get();

        // 각 항목별 이체 실행 (graceful: 실패해도 나머지 계속)
        int successCount = 0;
        for (BudgetDistributionProposalItem item : proposal.getItems()) {
            try {
                finTransferClient.transfer(
                        main.getAccountNo(),
                        item.getAccountNo(),
                        item.getAmount(),
                        "POCO 초기분배 - " + item.getCategoryLabel()
                );
                successCount++;
            } catch (Exception e) {
                log.warn("Initial distribution transfer failed for accountNo: {}, amount: {}, reason: {}",
                        item.getAccountNo(), item.getAmount(), e.getMessage());
            }
        }

        proposal.confirm();
        log.info("Initial distribution completed for userId: {} — {}/{} transfers succeeded",
                userId, successCount, proposal.getItems().size());
    }

    /**
     * 제안 취소
     */
    @Transactional
    public void cancel(Long userId, Long proposalId) {
        BudgetDistributionProposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new IllegalArgumentException("제안을 찾을 수 없습니다."));
        if (!proposal.getUserId().equals(userId)) throw new IllegalArgumentException("권한 없음");
        proposal.cancel();
    }

    // ── 내부 유틸 ──────────────────────────────────────────────────────────────

    private boolean isSalaryDeposit(Transaction tx, User user) {
        String kind = tx.getTransactionKind();
        // fin 서버 실제 입금 타입: DEPOSIT_TRANSFER 또는 ACCOUNT_DEPOSIT
        boolean isDeposit = "ACCOUNT_DEPOSIT".equals(kind) || "DEPOSIT_TRANSFER".equals(kind);
        if (!isDeposit) return false;
        BigDecimal salary = BigDecimal.valueOf(user.getSalaryAmount());
        BigDecimal amount = tx.getTransactionAmount().abs();
        // 월급 ±10% 범위 내
        return amount.compareTo(salary.multiply(new BigDecimal("0.9"))) >= 0
            && amount.compareTo(salary.multiply(new BigDecimal("1.1"))) <= 0;
    }
}
