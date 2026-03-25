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
import lombok.RequiredArgsConstructor;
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

@Service
@RequiredArgsConstructor
public class BudgetDistributionService {

    private final UserRepository userRepository;
    private final PocoAccountRepository pocoAccountRepository;
    private final TransactionRepository transactionRepository;
    private final BudgetDistributionProposalRepository proposalRepository;
    private final FinTransferClient finTransferClient;
    private final NotificationRepository notificationRepository;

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
     * 소비 패턴 기반 분배 제안 생성
     */
    private BudgetDistributionProposal createProposal(Long userId, User user, String yearMonth) {
        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId);
        // 주거래 계좌 제외한 나머지 계좌들에 분배
        Optional<PocoAccount> mainOpt = accounts.stream().filter(a -> Boolean.TRUE.equals(a.getIsPrimary())).findFirst();
        if (mainOpt.isEmpty() || accounts.size() < 2) {
            return BudgetDistributionProposal.builder()
                    .userId(userId).yearMonth(yearMonth)
                    .salaryAmount(BigDecimal.valueOf(user.getSalaryAmount()))
                    .build();
        }
        PocoAccount mainAccount = mainOpt.get();

        // 최근 3개월 지출 기반 비율 계산 (간소화: 계좌 수로 균등 분배)
        BigDecimal salary = BigDecimal.valueOf(user.getSalaryAmount());
        // 분배 대상 = 총 계좌 - 주거래계좌 (최대 3개)
        List<PocoAccount> targets = accounts.stream()
                .filter(a -> !a.getAccountId().equals(mainAccount.getAccountId()))
                .limit(3)
                .toList();

        // 잔액 부족 시 가용 잔액 기준으로 비례 조정
        BigDecimal available = mainAccount.getAccountBalance() != null
                ? mainAccount.getAccountBalance()
                : BigDecimal.ZERO;
        BigDecimal distribute = salary.min(available); // 가용 잔액과 월급 중 작은 값

        BigDecimal perAccount = targets.isEmpty() ? BigDecimal.ZERO
                : distribute.divide(BigDecimal.valueOf(targets.size()), 0, RoundingMode.DOWN);

        List<BudgetDistributionProposalItem> items = new ArrayList<>();
        for (PocoAccount target : targets) {
            items.add(BudgetDistributionProposalItem.builder()
                    .accountNo(target.getAccountNo())
                    .accountName(target.getAccountName())
                    .bankName(target.getBankName())
                    .amount(perAccount)
                    .categoryLabel(resolveCategoryLabel(target.getAccountName()))
                    .build());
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
        if (!"ACCOUNT_DEPOSIT".equals(tx.getTransactionKind())) return false;
        BigDecimal salary = BigDecimal.valueOf(user.getSalaryAmount());
        BigDecimal amount = tx.getTransactionAmount().abs();
        // 월급 ±10% 범위 내
        return amount.compareTo(salary.multiply(new BigDecimal("0.9"))) >= 0
            && amount.compareTo(salary.multiply(new BigDecimal("1.1"))) <= 0;
    }

    /** 계좌명에서 용도 레이블 추론 (단순 룰) */
    private String resolveCategoryLabel(String accountName) {
        if (accountName == null) return "생활비";
        String n = accountName;
        if (n.contains("저축") || n.contains("적금")) return "저축";
        if (n.contains("교통")) return "교통";
        if (n.contains("식비") || n.contains("생활")) return "생활비";
        if (n.contains("CMA") || n.contains("증권")) return "투자";
        return "생활비";
    }
}
