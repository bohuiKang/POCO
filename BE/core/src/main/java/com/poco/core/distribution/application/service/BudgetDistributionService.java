package com.poco.core.distribution.application.service;

import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.distribution.domain.model.BudgetDistributionProposal;
import com.poco.core.distribution.domain.model.BudgetDistributionProposalItem;
import com.poco.core.distribution.domain.repository.BudgetDistributionProposalRepository;
import com.poco.core.distribution.infrastructure.client.FinTransferClient;
import com.poco.core.distribution.infrastructure.client.InvestCashBalanceClient;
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
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class BudgetDistributionService {

    public static final String SWEEP_CATEGORY_LABEL = "여유 자금 (스윕)";

    private final UserRepository userRepository;
    private final PocoAccountRepository pocoAccountRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetDistributionProposalRepository proposalRepository;
    private final FinTransferClient finTransferClient;
    private final NotificationRepository notificationRepository;
    private final InvestCashBalanceClient investCashBalanceClient;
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

        // 이미 이번 달 PENDING 제안이 있으면 Skip (사용자가 아직 확인하지 않은 제안 존재)
        // CANCELLED도 포함: 사용자가 이번 달 이미 거부한 경우 재생성하지 않음
        // CONFIRMED는 이전 분배가 완료된 것이므로, 새 월급 입금 시 새 제안을 생성할 수 있어야 함
        boolean alreadyHandled = proposalRepository.existsByUserIdAndYearMonthAndStatus(userId, yearMonth, "PENDING")
                || proposalRepository.existsByUserIdAndYearMonthAndStatus(userId, yearMonth, "CANCELLED");
        if (alreadyHandled) {
            log.info("[distribution] proposal already exists/cancelled for userId: {}, yearMonth: {}", userId, yearMonth);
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
     * 제안 생성 진입점 — ZBB 기반 재분배 (영점 예산) 및 스윕 로직 연계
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

        List<Budget> budgets = budgetRepository.findAllByUserIdAndBudgetYearMonth(userId, yearMonth);
        List<MainCategory> categories = mainCategoryRepository.findAll();

        BudgetDistributionProposal proposal = BudgetDistributionProposal.builder()
                .userId(userId)
                .yearMonth(yearMonth)
                .salaryAmount(salary)
                .build();

        BigDecimal totalNeededForDistribution = BigDecimal.ZERO;

        // 1. ZBB Rebalancing Items 계산
        for (PocoAccount account : accounts) {
            if (account.getAccountId().equals(mainAccount.getAccountId())) continue;

            Long cid = account.getMainCategoryId();
            if (cid == null) continue;

            Optional<Budget> budgetOpt = budgets.stream()
                    .filter(b -> b.getMainCategoryId().equals(cid))
                    .findFirst();

            if (budgetOpt.isPresent() && budgetOpt.get().getTargetAmount() != null) {
                BigDecimal target = budgetOpt.get().getTargetAmount();
                BigDecimal currentInfo = account.getAccountBalance() != null ? account.getAccountBalance() : BigDecimal.ZERO;
                BigDecimal needed = target.subtract(currentInfo);

                // 목표 금액보다 현재 잔액이 많아 needed가 음수가 될 경우, 분배 이체를 진행하지 않는다.
                if (needed.compareTo(BigDecimal.ZERO) > 0) {
                    String catName = categories.stream()
                            .filter(c -> c.getMainCategoryId().equals(cid))
                            .map(MainCategory::getCategoryName)
                            .findFirst()
                            .orElse("기타");

                    proposal.getItems().add(BudgetDistributionProposalItem.builder()
                            .proposal(proposal)
                            .accountNo(account.getAccountNo())
                            .accountName(account.getAccountName())
                            .bankName(account.getBankName())
                            .amount(needed)
                            .categoryLabel(catName)
                            .build());

                    totalNeededForDistribution = totalNeededForDistribution.add(needed);
                }
            }
        }

        // 2. 스윕 금액 계산: 잔고 기반 (ZBB)
        // 사용자가 "실제 남은 돈 전체"를 스윕하기를 원하므로, 주거래 통장의 '총 잔액'에서 분배 필요 금액을 뺀 나머지를 구한다.
        BigDecimal mainBalance = mainAccount.getAccountBalance() != null ? mainAccount.getAccountBalance() : BigDecimal.ZERO;
        BigDecimal sweepAmount = mainBalance.subtract(totalNeededForDistribution);

        if (sweepAmount.compareTo(BigDecimal.ZERO) > 0) {
            // 증권 계좌 식별: bankName에 "증권" 포함 여부 기준
            // 국내 모든 증권사는 정식 명칭에 "증권" 포함 (한국투자증권, 미래에셋증권 등)
            Optional<PocoAccount> securitiesAccOpt = accounts.stream()
                .filter(a -> !a.getAccountId().equals(mainAccount.getAccountId()))
                .filter(a -> {
                    String bName = a.getBankName() != null ? a.getBankName() : "";
                    return bName.contains("증권");
                })
                .findFirst();

            securitiesAccOpt.ifPresent(secAccount -> {
                proposal.getItems().add(BudgetDistributionProposalItem.builder()
                        .proposal(proposal)
                        .accountNo(secAccount.getAccountNo())
                        .accountName(secAccount.getAccountName())
                        .bankName(secAccount.getBankName())
                        .amount(sweepAmount)
                        .categoryLabel(SWEEP_CATEGORY_LABEL)
                        .build());
            });
        }

        return proposal;
    }

    /**
     * 사용자 확인 → 이체 실행
     * @return Map { "success": 성공건수, "failed": 실패건수, "skipped": 스킵건수 }
     */
    @Transactional
    public Map<String, Integer> confirm(Long userId, Long proposalId, boolean skipSweep) {
        BudgetDistributionProposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new IllegalArgumentException("제안을 찾을 수 없습니다."));

        if (!proposal.getUserId().equals(userId)) throw new IllegalArgumentException("권한 없음");
        if (!"PENDING".equals(proposal.getStatus())) throw new IllegalStateException("이미 처리된 제안입니다.");

        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId);
        PocoAccount main = accounts.stream().filter(PocoAccount::getIsPrimary)
                .findFirst().orElseThrow(() -> new IllegalStateException("주거래 계좌가 없습니다."));

        int success = 0, failed = 0, skipped = 0;

        for (BudgetDistributionProposalItem item : proposal.getItems()) {
            if (skipSweep && SWEEP_CATEGORY_LABEL.equals(item.getCategoryLabel())) {
                skipped++;
                continue;
            }
            try {
                BigDecimal amount = item.getAmount();
                boolean isSweep = SWEEP_CATEGORY_LABEL.equals(item.getCategoryLabel());
                if (amount.compareTo(BigDecimal.ZERO) > 0) {
                    finTransferClient.transfer(
                            main.getAccountNo(),
                            item.getAccountNo(),
                            amount,
                            "POCO 예산분배 - " + item.getCategoryLabel()
                    );
                    // 스윕 이체 완료 후 invest 서버 cashBalance 자동 충전
                    if (isSweep) {
                        investCashBalanceClient.addCash(userId, amount);
                    }
                } else if (amount.compareTo(BigDecimal.ZERO) < 0) {
                    finTransferClient.transfer(
                            item.getAccountNo(),
                            main.getAccountNo(),
                            amount.abs(),
                            "POCO 예산회수 - " + item.getCategoryLabel()
                    );
                }
                success++;
            } catch (Exception e) {
                failed++;
                log.error("[distribution] Transfer failed for {}: {}", item.getCategoryLabel(), e.getMessage());
            }
        }

        proposal.confirm();
        log.info("[distribution] confirm done — success:{}, failed:{}, skipped:{} for userId:{}",
                success, failed, skipped, userId);
        return Map.of("success", success, "failed", failed, "skipped", skipped);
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
            proposal.setType("INITIAL");
        } catch (Exception e) {
            log.warn("Initial distribution: createProposal failed for userId: {}. reason: {}", userId, e.getMessage());
            return;
        }

        // 온보딩 자동 분배에선 스윕 아이템을 DB에 저장하지 않는다.
        // 스윕은 사용자가 직접 승인해야 하는 항목이므로 PENDING 제안에 포함되면 안 된다.
        proposal.getItems().removeIf(item -> SWEEP_CATEGORY_LABEL.equals(item.getCategoryLabel()));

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

        // 목표 이체 금액 총합 및 잔액 비교
        BigDecimal available = main.getAccountBalance() != null ? main.getAccountBalance() : BigDecimal.ZERO;
        BigDecimal totalNeeded = proposal.getItems().stream()
                .filter(i -> i.getAmount().compareTo(BigDecimal.ZERO) > 0)
                .map(BudgetDistributionProposalItem::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 잔액이 총액보다 부족하면 실제 이체 루프를 건너뜀 (제안은 CONFIRMED 로 저장)
        if (available.compareTo(totalNeeded) < 0) {
            log.warn("Initial distribution transfer skipped — insufficient balance. Required: {}, Available: {}", totalNeeded, available);
        } else {
            // 각 항목별 이체 실행 (graceful: 실패해도 나머지 계속)
            // 스윕 아이템은 위 removeIf로 이미 제거되어 이 루프에 포함되지 않음
            int successCount = 0;
            for (BudgetDistributionProposalItem item : proposal.getItems()) {
                try {
                    BigDecimal amount = item.getAmount();
                    if (amount.compareTo(BigDecimal.ZERO) > 0) {
                        finTransferClient.transfer(
                                main.getAccountNo(),
                                item.getAccountNo(),
                                amount,
                                "POCO 초기분배 - " + item.getCategoryLabel()
                        );
                    } else if (amount.compareTo(BigDecimal.ZERO) < 0) {
                        finTransferClient.transfer(
                                item.getAccountNo(),
                                main.getAccountNo(),
                                amount.abs(),
                                "POCO 초기회수 - " + item.getCategoryLabel()
                        );
                    }
                    successCount++;
                } catch (Exception e) {
                    log.warn("Initial distribution transfer failed for accountNo: {}, amount: {}, reason: {}",
                            item.getAccountNo(), item.getAmount(), e.getMessage());
                }
            }
            log.info("Initial distribution transfer completed for userId: {} — {}/{} transfers succeeded",
                    userId, successCount, proposal.getItems().size());
        }

        proposal.confirm();
        log.info("Initial distribution confirmation completed for userId: {}", userId);
    }

    /**
     * 사용자가 분배 제안을 취소 → status를 PENDING → CANCELLED 로 변경
     * 이후 fetchProposal 요청 시 해당 제안이 조회되지 않음
     */
    @Transactional
    public void cancel(Long userId, Long proposalId) {
        BudgetDistributionProposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new IllegalArgumentException("제안을 찾을 수 없습니다."));
        if (!proposal.getUserId().equals(userId)) throw new IllegalArgumentException("권한 없음");
        if (!"PENDING".equals(proposal.getStatus())) return; // 이미 처리됨 — 무시
        proposal.cancel();
        proposalRepository.save(proposal);
        log.info("[distribution] cancel — proposalId:{} cancelled for userId:{}", proposalId, userId);
    }

    // ── 내부 유틸 ──────────────────────────────────────────────────────────────

    private boolean isSalaryDeposit(Transaction tx, User user) {
        String kind = tx.getTransactionKind();
        // fin 서버 입금 타입
        boolean isDeposit = "ACCOUNT_DEPOSIT".equals(kind) || "DEPOSIT_TRANSFER".equals(kind);
        if (!isDeposit) return false;

        // 방어1: POCO 분배 이체는 summary에 "POCO" 포함 — 자기 계좌 이체 오인식 방지
        String summary = tx.getTransactionSummary();
        if (summary != null && summary.contains("POCO")) return false;

        if (user.getSalaryDay() == null || user.getSalaryAmount() == null) return false;

        // 방어2: 급여일 ±3일 이내 입금만 월급으로 인정
        int salaryDay = user.getSalaryDay();
        int txDay = tx.getTransactionAt().getDayOfMonth();
        int maxDayOfMonth = tx.getTransactionAt().toLocalDate().lengthOfMonth();
        // 월말/월초 경계 처리 (예: 급여일 30일인데 실제 입금이 1일)
        int diff = Math.abs(txDay - salaryDay);
        int wrappedDiff = Math.min(diff, maxDayOfMonth - diff);
        if (wrappedDiff > 3) return false;

        BigDecimal salary = BigDecimal.valueOf(user.getSalaryAmount());
        BigDecimal amount = tx.getTransactionAmount().abs();
        // 월급 ±10% 범위 내
        return amount.compareTo(salary.multiply(new BigDecimal("0.9"))) >= 0
            && amount.compareTo(salary.multiply(new BigDecimal("1.1"))) <= 0;
    }
}
