package com.poco.fin.cardpayments.service;

import com.poco.fin.cardpayments.domain.CardPayment;
import com.poco.fin.cardpayments.dto.CardPaymentResponse;
import com.poco.fin.cardpayments.dto.CreateCardPaymentRequest;
import com.poco.fin.cardpayments.repository.CardPaymentRepository;
import com.poco.fin.cards.domain.Card;
import com.poco.fin.cards.domain.CardTransaction;
import com.poco.fin.cards.repository.CardRepository;
import com.poco.fin.cards.repository.CardTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.util.TxUniqueNoGenerator;
import com.poco.fin.merchants.domain.Merchant;
import com.poco.fin.merchants.repository.MerchantRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class CardPaymentServiceTest {

    @InjectMocks
    private CardPaymentService cardPaymentService;

    @Mock
    private CardPaymentRepository cardPaymentRepository;

    @Mock
    private CardTransactionRepository cardTransactionRepository;

    @Mock
    private CardRepository cardRepository;

    @Mock
    private MerchantRepository merchantRepository;

    @Mock
    private TxUniqueNoGenerator txUniqueNoGenerator;

    private Card card;
    private Merchant merchant;

    @BeforeEach
    void setUp() {
        card = Card.builder()
                .cardId(1L)
                .cardNo("5123456789012345")
                .userId(1L)
                .linkedAccountId(1L)
                .cardProductId(1L)
                .cardExpiryDate(LocalDate.now().plusYears(5))
                .build();

        merchant = Merchant.builder()
                .merchantId(1L)
                .merchantName("TEST-MART")
                .categoryId(1L)
                .businessRegistrationNo("123-45-67890")
                .build();
    }

    @Test
    @DisplayName("카드 결제 성공")
    void pay_success() {
        // given
        CreateCardPaymentRequest request = new CreateCardPaymentRequest(1L, 1L, new BigDecimal("10000.00"));
        given(cardRepository.findById(1L)).willReturn(Optional.of(card));
        given(merchantRepository.findById(1L)).willReturn(Optional.of(merchant));
        given(txUniqueNoGenerator.generateCardTx()).willReturn("CTX-1");
        given(cardTransactionRepository.save(any())).willAnswer(inv -> {
            CardTransaction tx = inv.getArgument(0);
            return CardTransaction.builder()
                    .cardId(tx.getCardId())
                    .transactionUniqueNo(tx.getTransactionUniqueNo())
                    .merchantId(tx.getMerchantId())
                    .merchantName(tx.getMerchantName())
                    .transactionBalance(tx.getTransactionBalance())
                    .cardStatus(tx.getCardStatus())
                    .build();
        });
        given(cardPaymentRepository.save(any())).willAnswer(inv -> inv.getArgument(0));

        // when
        CardPaymentResponse response = cardPaymentService.pay(request);

        // then
        assertThat(response.status()).isEqualTo("APPROVED");
        assertThat(response.transaction().transactionBalance()).isEqualByComparingTo("10000.00");
        verify(cardPaymentRepository).save(any(CardPayment.class));
    }

    @Test
    @DisplayName("카드 결제 취소 성공")
    void cancel_success() {
        // given
        CardTransaction originalTx = CardTransaction.builder()
                .cardId(1L)
                .transactionUniqueNo("CTX-OLD")
                .transactionBalance(new BigDecimal("10000.00"))
                .cardStatus("APPROVED")
                .build();
        
        CardPayment payment = CardPayment.builder()
                .cardTransactionId(1L)
                .build();

        given(cardPaymentRepository.findById(1L)).willReturn(Optional.of(payment));
        given(cardTransactionRepository.findById(1L)).willReturn(Optional.of(originalTx));
        given(txUniqueNoGenerator.generateCardTx()).willReturn("CTX-CANCEL");
        given(cardTransactionRepository.save(any())).willAnswer(inv -> inv.getArgument(0));

        // when
        CardPaymentResponse response = cardPaymentService.cancel(1L);

        // then
        assertThat(response.status()).isEqualTo("CANCELLED");
        assertThat(originalTx.getCardStatus()).isEqualTo("CANCELLED");
        verify(cardTransactionRepository).save(any(CardTransaction.class));
    }
}
