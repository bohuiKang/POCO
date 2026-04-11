package com.poco.core.transaction.api.facade;

import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import com.poco.core.transaction.application.service.TransactionClassificationService;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import com.poco.core.account.domain.repository.PocoAccountRepository;
import com.poco.core.account.domain.model.PocoAccount;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class TransactionCommandFacadeImpl implements TransactionCommandFacade {

    private final TransactionRepository transactionRepository;
    private final TransactionClassificationService classificationService;
    private final UserRepository userRepository;
    private final PocoAccountRepository pocoAccountRepository;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveTransaction(TransactionSyncDto dto) {
        java.time.LocalDateTime transactionAt = java.time.LocalDateTime.of(dto.getTransactionDate(),
                dto.getTransactionTime());

        // bankUserId 기반 실사용자 ID 조회
        User user = userRepository.findByBankUserId(dto.getBankUserId())
                .orElseThrow(
                        () -> new IllegalArgumentException("User not found for bankUserId: " + dto.getBankUserId()));

        // 하드매핑 분류 서비스 호출 (실제 등록 계좌 대조 포함)
        TransactionClassificationService.ClassificationResult classification = classificationService
                .classify(dto.getTransactionTypeName(), dto.getBankUserId(), dto.getTransactionAccountNo());

        PocoAccount account = pocoAccountRepository.findById(dto.getAccountId()).orElse(null);
        boolean isSecuritiesAccount = false;
        if (account != null && account.getBankName() != null) {
            isSecuritiesAccount = Set.of("증권", "투자", "자산운용").stream().anyMatch(account.getBankName()::contains);
        }

        Transaction tx = Transaction.builder()
                .accountId(dto.getAccountId())
                .finTransactionId(dto.getFinTransactionId())
                .transactionUniqueNo(dto.getTransactionUniqueNo())
                .transactionAt(transactionAt)
                .transactionAmount(dto.getTransactionBalance().abs())
                .transactionKind(dto.getTransactionType())
                .transactionSummary(dto.getTransactionSummary())
                .transactionMemo(dto.getTransactionMemo())
                .transactionAfterBalance(dto.getTransactionAfterBalance())
                .userId(user.getUserId())
                .mainCategoryId(classification.getMainCategoryId())
                .subCategoryId(classification.getSubCategoryId())
                .isReflectedInSpending(isSecuritiesAccount ? false : classification.isReflectedInSpending())
                .build();
        transactionRepository.saveAndFlush(tx);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveAllTransactions(java.util.List<TransactionSyncDto> dtos, Long userId) {
        if (dtos == null || dtos.isEmpty()) return;

        Long accountIdForBatch = dtos.get(0).getAccountId();
        PocoAccount account = pocoAccountRepository.findById(accountIdForBatch).orElse(null);
        boolean isSecuritiesAccount = false;
        if (account != null && account.getBankName() != null) {
            isSecuritiesAccount = Set.of("증권", "투자", "자산운용").stream().anyMatch(account.getBankName()::contains);
        }
        final boolean finalIsSecurities = isSecuritiesAccount;

        java.util.List<Transaction> transactions = dtos.stream().map(dto -> {
            java.time.LocalDateTime transactionAt = java.time.LocalDateTime.of(dto.getTransactionDate(),
                    dto.getTransactionTime());

            String transactionKind;
            Long mainCategoryId;
            Long subCategoryId;
            boolean reflectedInSpending;
            String merchantName;

            if (dto.isCheckCardPayment()) {
                // 카드 결제 내역: merchantName, 카테고리 직접 사용
                transactionKind = "CHECK_CARD";
                mainCategoryId = dto.getMainCategoryId();
                subCategoryId = dto.getSubCategoryId();
                reflectedInSpending = true;
                merchantName = dto.getMerchantName();

                // 동일 시각 + 동일 금액의 출금이체 내역 이미 존재 시 삭제 (WITHDRAWAL_TRANSFER)
                transactionRepository.findByAccountIdAndTransactionAtAndTransactionAmountAndTransactionKind(
                        dto.getAccountId(), transactionAt, dto.getTransactionBalance().abs(), "WITHDRAWAL_TRANSFER"
                ).ifPresent(transactionRepository::delete);

            } else {
                // 일반 계좌 이체 내역: 기존 분류 로직 사용
                TransactionClassificationService.ClassificationResult classification = classificationService
                        .classify(dto.getTransactionTypeName(), dto.getBankUserId(), dto.getTransactionAccountNo());
                transactionKind = dto.getTransactionType();
                mainCategoryId = classification.getMainCategoryId();
                subCategoryId = classification.getSubCategoryId();
                reflectedInSpending = classification.isReflectedInSpending();
                merchantName = null;
                
                if (finalIsSecurities) {
                    reflectedInSpending = false;
                }
            }

            return Transaction.builder()
                    .accountId(dto.getAccountId())
                    .finTransactionId(dto.getFinTransactionId())
                    .transactionUniqueNo(dto.getTransactionUniqueNo())
                    .transactionAt(transactionAt)
                    .transactionAmount(dto.getTransactionBalance().abs())
                    .transactionKind(transactionKind)
                    .transactionSummary(dto.getTransactionSummary())
                    .transactionMemo(dto.getTransactionMemo())
                    .transactionAfterBalance(dto.getTransactionAfterBalance())
                    .merchantName(merchantName)
                    .userId(userId)
                    .mainCategoryId(mainCategoryId)
                    .subCategoryId(subCategoryId)
                    .isReflectedInSpending(reflectedInSpending)
                    .build();
        }).collect(java.util.stream.Collectors.toList());
        
        transactionRepository.saveAll(transactions);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = true)
    public boolean existsByFinTransactionId(Long finTransactionId) {
        return transactionRepository.existsByFinTransactionId(finTransactionId);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW, readOnly = true)
    public boolean existsByTransactionUniqueNo(String transactionUniqueNo) {
        return transactionRepository.existsByTransactionUniqueNo(transactionUniqueNo);
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.Set<Long> findAllFinTransactionIdsByAccountId(Long accountId) {
        return transactionRepository.findAllFinTransactionIdsByAccountId(accountId);
    }

    @Override
    @Transactional
    public int deduplicateWithdrawalTransfers() {
        return transactionRepository.deleteWithdrawalTransfersMatchingCheckCards();
    }
}
