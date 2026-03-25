package com.poco.fin.cardpayments.service;

import com.poco.fin.cardpayments.domain.CardPayment;
import com.poco.fin.cardpayments.dto.CardPaymentResponse;
import com.poco.fin.cardpayments.dto.CreateCardPaymentRequest;
import com.poco.fin.cardpayments.repository.CardPaymentRepository;
import com.poco.fin.cards.domain.Card;
import com.poco.fin.cards.domain.CardTransaction;
import com.poco.fin.cards.dto.CardTransactionResponse;
import com.poco.fin.cards.repository.CardRepository;
import com.poco.fin.cards.repository.CardTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.util.TxUniqueNoGenerator;
import com.poco.fin.merchants.domain.Merchant;
import com.poco.fin.merchants.repository.MerchantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;

@RequiredArgsConstructor
@Service
public class CardPaymentService {

    private final CardPaymentRepository cardPaymentRepository;
    private final CardTransactionRepository cardTransactionRepository;
    private final CardRepository cardRepository;
    private final MerchantRepository merchantRepository;
    private final com.poco.fin.categories.repository.CategoryRepository categoryRepository;
    private final TxUniqueNoGenerator txUniqueNoGenerator;

    @Transactional
    public CardPaymentResponse pay(CreateCardPaymentRequest request) {
        Card card = cardRepository.findById(request.cardId())
                .orElseThrow(() -> new FinException(ErrorCode.CARD_NOT_FOUND));

        Merchant merchant = merchantRepository.findById(request.merchantId())
                .orElseThrow(() -> new FinException(ErrorCode.MERCHANT_NOT_FOUND));

        com.poco.fin.categories.domain.Category category = categoryRepository.findById(merchant.getCategoryId())
                .orElseThrow(() -> new FinException(ErrorCode.MERCHANT_NOT_FOUND));

        if (request.amount() == null || request.amount().signum() <= 0) {
            throw new FinException(ErrorCode.INVALID_PAYMENT_AMOUNT);
        }

        LocalDate today = request.transactionDate() != null ? request.transactionDate() : LocalDate.now();
        LocalTime now = request.transactionTime() != null ? request.transactionTime() : LocalTime.now();

        String txNo = txUniqueNoGenerator.generateCardTx();
        CardTransaction tx = CardTransaction.builder()
                .cardId(card.getCardId())
                .transactionUniqueNo(txNo)
                .merchantId(merchant.getMerchantId())
                .merchantName(merchant.getMerchantName())
                .categoryId(merchant.getCategoryId())
                .categoryName(category.getCategoryName())
                .transactionDate(today)
                .transactionTime(now)
                .transactionBalance(request.amount())
                .cardStatus("APPROVED")
                .build();
        CardTransaction savedTx = cardTransactionRepository.save(tx);

        CardPayment payment = CardPayment.builder()
                .cardTransactionId(savedTx.getCardTransactionId())
                .build();
        CardPayment savedPayment = cardPaymentRepository.save(payment);

        return CardPaymentResponse.of(savedPayment, CardTransactionResponse.from(savedTx));
    }

    @Transactional
    public CardPaymentResponse cancel(Long cardPaymentId) {
        CardPayment payment = cardPaymentRepository.findById(cardPaymentId)
                .orElseThrow(() -> new FinException(ErrorCode.CARD_PAYMENT_NOT_FOUND));

        if (payment.isCancelled()) {
            throw new FinException(ErrorCode.ALREADY_CANCELLED);
        }

        // 원거래 조회
        CardTransaction originalTx = cardTransactionRepository.findById(payment.getCardTransactionId())
                .orElseThrow(() -> new FinException(ErrorCode.CARD_PAYMENT_NOT_FOUND));

        if (originalTx.isBillingCompleted()) {
            throw new FinException(ErrorCode.BILLING_COMPLETED);
        }

        // 원거래 취소 처리
        originalTx.cancel();

        // 취소 거래 내역 기록
        String cancelTxNo = txUniqueNoGenerator.generateCardTx();
        CardTransaction cancelTx = CardTransaction.builder()
                .cardId(originalTx.getCardId())
                .transactionUniqueNo(cancelTxNo)
                .merchantId(originalTx.getMerchantId())
                .merchantName(originalTx.getMerchantName())
                .categoryId(originalTx.getCategoryId())
                .transactionDate(LocalDate.now())
                .transactionTime(LocalTime.now())
                .transactionBalance(originalTx.getTransactionBalance())
                .cardStatus("CANCELLED")
                .build();
        CardTransaction savedCancelTx = cardTransactionRepository.save(cancelTx);

        payment.cancel(savedCancelTx.getCardTransactionId());

        return CardPaymentResponse.of(payment, CardTransactionResponse.from(savedCancelTx));
    }
}
