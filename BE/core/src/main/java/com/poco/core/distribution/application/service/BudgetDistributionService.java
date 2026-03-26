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
import org.springframework.transaction.annotation.Propagation;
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
        if (user == null) { log.warn("[distribution] user not found: {}", userId); return; }
        if (user.getSalaryAmount() == null || user.getSalaryDay() == null) {
            log.warn("[distribution] salaryAmount/salaryDay not set for userId: {}", userId); return;
        }

        String yearMonth = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMM"));

        // 이미 이번 달 PENDING 또는 CONFIRMED 제안이 있으면 Skip
        if (proposalRepository.existsByUserIdAndYearMonthAndStatus(userId, yearMonth, "PENDING") ||
            proposalRepository.existsByUserIdAndYearMonthAndStatus(userId, yearMonth, "CONFIRMED")) {
            log.info("[distribution] proposal already exists for userId: {}, yearMonth: {}", userId, yearMonth);
            return;
        }

        // 최근 입금 중 월급으로 추정되는 항목 탐색
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        List<Transaction> monthTxs = transactionRepository
                .findAllByUserIdAndTransactionAtBetweenOrderByTransactionAtDesc(userId, monthStart, LocalDateTime.now());

        log.info("[distribution] this-month txs count: {} for userId: {}", monthTxs.size(), userId);
        monthTxs.forEach(tx -> log.info("[distribution] tx kind={} amount={}", tx.getTransactionKind(), tx.getTransactionAmount()));

        boolean hasSalary = monthTxs.stream().anyMatch(tx -> isSalaryDeposit(tx, user));
        log.info("[distribution] hasSalary={} for userId: {} (salaryAmount={})", hasSalary, userId, user.getSalaryAmount());

        if (!hasSalary) return;

        // 제안 생성
        BudgetDistributionProposal proposal = createProposal(userId, user, yearMonth);
        log.info("[distribution] proposal items count: {}", proposal.getItems().size());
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
     * 제안 생성 진입점 — 조립(계좌/잔액 준비) 후 계산 위임
     *
     * TODO(AI 고도화): calculateDistribution() 호출 부분을 AI 서버 응답으로 교체할 것.
     *   - AI 서버에서 List<DistributionItemDto> 형태로 받아 그대로 매핑하면 됨.
     */
    private BudgetDistributionProposal createProposal(Long userId, User user, String yearMonth) {
        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId);
        Optional<PocoAccount> mainOpt = accounts.stream()
                .filter(a -> Boolean.TRUE.equals(a.getIsPrimary()))
                .findFirst();

        BigDecimal salary = BigDecimal.valueOf(user.getSalaryAmount());

        // 주거래 계좌 없거나 서브 계좌가 없으면 빈 제안 반환
        if (mainOpt.isEmpty() || accounts.size() < 2) {
            return BudgetDistributionProposal.builder()
                    .userId(userId).yearMonth(yearMonth)
                    .salaryAmount(salary)
                    .build();
        }

        PocoAccount mainAccount = mainOpt.get();
        BigDecimal available = mainAccount.getAccountBalance() != null
                ? mainAccount.getAccountBalance() : BigDecimal.ZERO;
        // 분배 가능 상한 = min(월급, 주거래 계좌 잔액)
        BigDecimal distributeMax = salary.min(available);

        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        List<MainCategory> categories = mainCategoryRepository.findAll();
        List<PocoAccount> subAccounts = accounts.stream()
                .filter(a -> !a.getAccountId().equals(mainAccount.getAccountId()))
                .toList();

        // ── 계산 로직 (여기만 AI 서버 응답으로 교체하면 됨) ──────────────────
        List<BudgetDistributionProposalItem> rawItems =
                calculateDistribution(subAccounts, budgets, categories, distributeMax);
        // ────────────────────────────────────────────────────────────────────

        BudgetDistributionProposal proposal = BudgetDistributionProposal.builder()
                .userId(userId)
                .yearMonth(yearMonth)
                .salaryAmount(salary)
                .build();

        rawItems.forEach(raw -> proposal.getItems().add(
                BudgetDistributionProposalItem.builder()
                        .proposal(proposal)
                        .accountNo(raw.getAccountNo())
                        .accountName(raw.getAccountName())
                        .bankName(raw.getBankName())
                        .amount(raw.getAmount())
                        .categoryLabel(raw.getCategoryLabel())
                        .build()
        ));

        return proposal;
    }

    /**
     * 예산 비율 기반 분배 계산 (Option A — 룰 기반)
     *
     * 로직:
     *   1. 서브 계좌에 mainCategoryId가 매핑돼 있고, 해당 카테고리에 예산이 설정된 항목만 대상
     *   2. 대상 예산 합계 대비 각 카테고리 비중으로 distributeMax를 배분
     *   3. 각 항목 금액은 100원 단위로 내림(이체 편의)
     *   4. 누적 합계가 distributeMax를 초과하지 않도록 마지막 항목에서 조정
     *
     * TODO(AI 고도화): 이 메서드 전체를 AI 서버 호출 결과 매핑으로 교체.
     */
    private List<BudgetDistributionProposalItem> calculateDistribution(
            List<PocoAccount> subAccounts,
            List<Budget> budgets,
            List<MainCategory> categories,
            BigDecimal distributeMax) {

        // 1. 계좌-카테고리-예산 매핑 후보 수집
        record Candidate(PocoAccount account, Budget budget, String categoryName) {}
        List<Candidate> candidates = new ArrayList<>();

        for (PocoAccount account : subAccounts) {
            Long cid = account.getMainCategoryId();
            if (cid == null) continue;

            budgets.stream()
                    .filter(b -> b.getMainCategoryId().equals(cid))
                    .filter(b -> b.getTargetAmount() != null && b.getTargetAmount().compareTo(BigDecimal.ZERO) > 0)
                    .findFirst()
                    .ifPresent(budget -> {
                        String catName = categories.stream()
                                .filter(c -> c.getMainCategoryId().equals(cid))
                                .map(MainCategory::getCategoryName)
                                .findFirst()
                                .orElse("기타");
                        candidates.add(new Candidate(account, budget, catName));
                    });
        }

        if (candidates.isEmpty()) return List.of();

        // 2. 예산 총합 계산
        BigDecimal totalBudget = candidates.stream()
                .map(c -> c.budget().getTargetAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 3. 비율 기반으로 distributeMax 배분 (100원 단위 내림)
        BigDecimal unit = new BigDecimal("10000");
        List<BudgetDistributionProposalItem> items = new ArrayList<>();
        BigDecimal allocated = BigDecimal.ZERO;

        for (int i = 0; i < candidates.size(); i++) {
            Candidate c = candidates.get(i);
            BigDecimal ratio = c.budget().getTargetAmount()
                    .divide(totalBudget, 10, RoundingMode.HALF_UP);

            BigDecimal raw = distributeMax.multiply(ratio);
            // 마지막 항목은 나머지 금액 전부 할당 (반올림 오차 방지)
            BigDecimal amount = (i == candidates.size() - 1)
                    ? distributeMax.subtract(allocated)
                    : raw.divide(unit, 0, RoundingMode.DOWN).multiply(unit);

            if (amount.compareTo(BigDecimal.ZERO) <= 0) continue;

            items.add(BudgetDistributionProposalItem.builder()
                    .accountNo(c.account().getAccountNo())
                    .accountName(c.account().getAccountName())
                    .bankName(c.account().getBankName())
                    .amount(amount)
                    .categoryLabel(c.categoryName())
                    .build());

            allocated = allocated.add(amount);
        }

        return items;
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
     * - REQUIRES_NEW: finalizeBudget()의 트랜잭션(계좌 카테고리 매핑 save)이 commit된 후
     *   새 트랜잭션에서 실행되어야 계좌의 mainCategoryId를 정상적으로 읽을 수 있음
     * - 이미 이번 달 CONFIRMED 제안이 있으면 skip (중복 방지)
     * - 주거래 계좌 없음 / 서브 계좌 없음 / 잔액 부족 / fin 서버 오류 등은 graceful하게 처리
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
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
