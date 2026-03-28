package com.poco.core.card.api.facade;

import com.poco.core.card.domain.model.Card;
import com.poco.core.card.domain.model.CardTransaction;
import com.poco.core.card.domain.repository.CardRepository;
import com.poco.core.card.domain.repository.CardTransactionRepository;
import com.poco.core.transaction.application.service.TransactionClassificationService;
import com.poco.core.transaction.domain.model.Transaction;
import com.poco.core.transaction.domain.repository.TransactionRepository;
import com.poco.core.auth.domain.model.User;
import com.poco.core.auth.domain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;

@Component
@RequiredArgsConstructor
public class CardCommandFacadeImpl implements CardCommandFacade {

    private final CardRepository cardRepository;
    private final CardTransactionRepository cardTransactionRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionClassificationService classificationService;
    private final UserRepository userRepository;
    private final PocoAccountRepository pocoAccountRepository;

    @Override
    @Transactional
    public Long upsertCard(CardSyncDto dto) {
        Card card = cardRepository.findByFinCardId(dto.getFinCardId())
                .orElseGet(() -> Card.builder()
                        .bankUserId(dto.getBankUserId())
                        .finCardId(dto.getFinCardId())
                        .linkedAccountId(dto.getLinkedAccountId())
                        .cardNo(dto.getCardNo())
                        .cardExpiryDate(dto.getCardExpiryDate())
                        .status(dto.getStatus())
                        .build());
        return cardRepository.save(card).getCardId();
    }

    @Override
    @Transactional
    public void saveCardTransaction(CardTransactionSyncDto dto) {
        // 1. 카드 승인 내역 자체 저장 (로그용)
        CardTransaction cardTx = CardTransaction.builder()
                .cardId(dto.getCardId())
                .finCardTransactionId(dto.getFinCardTransactionId())
                .transactionUniqueNo(dto.getTransactionUniqueNo())
                .categoryId(dto.getCategoryId())
                .categoryName(dto.getCategoryName())
                .merchantId(dto.getMerchantId())
                .merchantName(dto.getMerchantName())
                .transactionDate(dto.getTransactionDate())
                .transactionTime(dto.getTransactionTime())
                .transactionBalance(dto.getTransactionBalance())
                .cardStatus(dto.getCardStatus())
                .build();
        cardTransactionRepository.save(cardTx);

        // 2. 통합 거래 내역(poco_core.transactions)에 분류 후 저장 (지출 분석용)
        if (!transactionRepository.existsByFinTransactionId(dto.getFinCardTransactionId())) {
            LocalDateTime transactionAt = LocalDateTime.of(dto.getTransactionDate(), dto.getTransactionTime());
            
            // bankUserId 기반 실사용자 ID 조회
            User user = userRepository.findByBankUserId(dto.getBankUserId())
                    .orElseThrow(() -> new IllegalArgumentException("User not found for bankUserId: " + dto.getBankUserId()));

            // 하드매핑 분류 서비스 호출 (실제 등록 계좌 대조 포함, 카드는 상대 계좌가 없으므로 null 전달)
            TransactionClassificationService.ClassificationResult classification = classificationService
                    .classify(dto.getCategoryName(), dto.getBankUserId(), null);

            Long targetAccountId = null;
            if (classification.getMainCategoryId() != null) {
                targetAccountId = pocoAccountRepository.findAllByUserId(user.getUserId()).stream()
                        .filter(acc -> classification.getMainCategoryId().equals(acc.getMainCategoryId()))
                        .map(PocoAccount::getAccountId)
                        .findFirst()
                        .orElse(null);
            }

            Transaction tx = Transaction.builder()
                    .userId(user.getUserId()) // 실제 userId 매핑
                    .accountId(targetAccountId) // 매핑된 봉투 통장
                    .cardId(dto.getCardId())
                    .finTransactionId(dto.getFinCardTransactionId()) // 카드 거래 식별자도 통합 필드에 저장
                    .transactionUniqueNo(dto.getTransactionUniqueNo())
                    .transactionAt(transactionAt)
                    .transactionAmount(dto.getTransactionBalance().abs())
                    .transactionKind("CHECK_CARD")
                    .merchantName(dto.getMerchantName())
                    .mainCategoryId(classification.getMainCategoryId())
                    .subCategoryId(classification.getSubCategoryId())
                    .isReflectedInSpending(classification.isReflectedInSpending())
                    .build();
            transactionRepository.save(tx);
        }
    }

    @Override
    @Transactional
    public void saveAllCardTransactions(java.util.List<CardTransactionSyncDto> dtos, Long userId) {
        if (dtos == null || dtos.isEmpty()) return;

        java.util.List<CardTransaction> cardTxs = new java.util.ArrayList<>();
        java.util.List<Transaction> coreTxs = new java.util.ArrayList<>();

        // 통합 거래 내역의 중복 여부를 미리 조회하기 위해 finCardTransactionId 목록 생성
        java.util.Set<Long> finTxIds = dtos.stream()
                .map(CardTransactionSyncDto::getFinCardTransactionId)
                .collect(java.util.stream.Collectors.toSet());
        // 실제로는 transactionRepository에 findAllByFinTransactionIdIn 과 같은 메서드가 없으면 루프 안에서 exists 확인해야 하지만, 
        // SyncService에서 호출 전에 이미 걸러졌다고 보장할 수도 있음. 다만 여기서는 안전하게 개별 확인하거나 넘어갈 수 있음.
        // SyncService에서 CardTransactionSyncDto 생성하기 전에 이미 existing 확인을 거치므로 그냥 저장해도 됨.

        for (CardTransactionSyncDto dto : dtos) {
            CardTransaction cardTx = CardTransaction.builder()
                    .cardId(dto.getCardId())
                    .finCardTransactionId(dto.getFinCardTransactionId())
                    .transactionUniqueNo(dto.getTransactionUniqueNo())
                    .categoryId(dto.getCategoryId())
                    .categoryName(dto.getCategoryName())
                    .merchantId(dto.getMerchantId())
                    .merchantName(dto.getMerchantName())
                    .transactionDate(dto.getTransactionDate())
                    .transactionTime(dto.getTransactionTime())
                    .transactionBalance(dto.getTransactionBalance())
                    .cardStatus(dto.getCardStatus())
                    .build();
            cardTxs.add(cardTx);

            LocalDateTime transactionAt = LocalDateTime.of(dto.getTransactionDate(), dto.getTransactionTime());
            TransactionClassificationService.ClassificationResult classification = classificationService
                    .classify(dto.getCategoryName(), dto.getBankUserId(), null);

            Long targetAccountId = null;
            if (classification.getMainCategoryId() != null) {
                targetAccountId = pocoAccountRepository.findAllByUserId(userId).stream()
                        .filter(acc -> classification.getMainCategoryId().equals(acc.getMainCategoryId()))
                        .map(PocoAccount::getAccountId)
                        .findFirst()
                        .orElse(null);
            }

            Transaction tx = Transaction.builder()
                    .userId(userId)
                    .accountId(targetAccountId)
                    .cardId(dto.getCardId())
                    // finTransactionId는 account_transactions의 고유 식별자용이므로,
                    // 카드 결제의 번호(finCardTransactionId)를 매핑하면 Unique 제약조건 충돌이 발생하여 제거함.
                    .transactionUniqueNo(dto.getTransactionUniqueNo())
                    .transactionAt(transactionAt)
                    .transactionAmount(dto.getTransactionBalance().abs())
                    .transactionKind("CHECK_CARD")
                    .merchantName(dto.getMerchantName())
                    .mainCategoryId(classification.getMainCategoryId())
                    .subCategoryId(classification.getSubCategoryId())
                    .isReflectedInSpending(classification.isReflectedInSpending())
                    .build();
            coreTxs.add(tx);
        }

        cardTransactionRepository.saveAll(cardTxs);
        transactionRepository.saveAll(coreTxs);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean existsByFinCardTransactionId(Long finCardTransactionId) {
        return cardTransactionRepository.existsByFinCardTransactionId(finCardTransactionId);
    }

    @Override
    @Transactional(readOnly = true)
    public java.util.Set<Long> findAllFinCardTransactionIdsByCardId(Long cardId) {
        return cardTransactionRepository.findAllFinCardTransactionIdsByCardId(cardId);
    }

    @Override
    @Transactional(readOnly = true)
    public Long findLinkedAccountId(Long internalCardId) {
        return cardRepository.findByCardId(internalCardId)
                .map(Card::getLinkedAccountId)
                .orElse(null);
    }
}

