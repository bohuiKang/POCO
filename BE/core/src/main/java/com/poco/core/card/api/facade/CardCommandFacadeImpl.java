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

@Component
@RequiredArgsConstructor
public class CardCommandFacadeImpl implements CardCommandFacade {

    private final CardRepository cardRepository;
    private final CardTransactionRepository cardTransactionRepository;
    private final TransactionRepository transactionRepository;
    private final TransactionClassificationService classificationService;
    private final UserRepository userRepository;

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

            Transaction tx = Transaction.builder()
                    .userId(user.getUserId()) // 실제 userId 매핑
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
    @Transactional(readOnly = true)
    public boolean existsByFinCardTransactionId(Long finCardTransactionId) {
        return cardTransactionRepository.existsByFinCardTransactionId(finCardTransactionId);
    }
}
