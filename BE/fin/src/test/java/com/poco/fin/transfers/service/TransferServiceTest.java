package com.poco.fin.transfers.service;

import com.poco.fin.accounts.domain.Account;
import com.poco.fin.accounts.domain.AccountTransaction;
import com.poco.fin.accounts.repository.AccountRepository;
import com.poco.fin.accounts.repository.AccountTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.util.TxUniqueNoGenerator;
import com.poco.fin.transfers.dto.CreateTransferRequest;
import com.poco.fin.transfers.dto.TransferResponse;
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
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class TransferServiceTest {

    @InjectMocks
    private TransferService transferService;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private AccountTransactionRepository accountTransactionRepository;

    @Mock
    private TxUniqueNoGenerator txUniqueNoGenerator;

    private Account fromAccount;
    private Account toAccount;

    @BeforeEach
    void setUp() {
        fromAccount = Account.builder()
                .userId(1L)
                .bankCode("001")
                .bankName("KOOKMIN")
                .accountNo("111111111")
                .accountName("SENDER")
                .accountTypeCode("SAVINGS")
                .accountTypeName("Checking")
                .accountCreatedDate(LocalDate.now())
                .dailyTransferLimit(new BigDecimal("1000000.00"))
                .oneTimeTransferLimit(new BigDecimal("500000.00"))
                .accountBalance(new BigDecimal("10000.00"))
                .currency("KRW")
                .build();

        toAccount = Account.builder()
                .userId(2L)
                .bankCode("002")
                .bankName("SHINHAN")
                .accountNo("222222222")
                .accountName("RECEIVER")
                .accountTypeCode("SAVINGS")
                .accountTypeName("Checking")
                .accountCreatedDate(LocalDate.now())
                .accountBalance(new BigDecimal("0.00"))
                .currency("KRW")
                .build();
    }

    @Test
    @DisplayName("이체 성공 - 잔액 차감 및 증가 확인")
    void transfer_success() {
        // given
        BigDecimal amount = new BigDecimal("5000.00");
        CreateTransferRequest request = new CreateTransferRequest(
                fromAccount.getAccountNo(), toAccount.getAccountNo(), amount, "MEMO");

        given(accountRepository.findByAccountNoWithLock(fromAccount.getAccountNo()))
                .willReturn(Optional.of(fromAccount));
        given(accountRepository.findByAccountNoWithLock(toAccount.getAccountNo()))
                .willReturn(Optional.of(toAccount));
        given(txUniqueNoGenerator.generateAccountTx()).willReturn("TX-123", "TX-456");

        // when
        TransferResponse response = transferService.transfer(request);

        // then
        assertThat(fromAccount.getAccountBalance()).isEqualByComparingTo("5000.00");
        assertThat(toAccount.getAccountBalance()).isEqualByComparingTo("5000.00");
        verify(accountTransactionRepository, times(2)).save(any(AccountTransaction.class));
        assertThat(response.withdrawal().transactionBalance()).isEqualByComparingTo(amount);
        assertThat(response.deposit().transactionBalance()).isEqualByComparingTo(amount);
    }

    @Test
    @DisplayName("이체 실패 - 잔액 부족")
    void transfer_fail_insufficient_balance() {
        // given
        BigDecimal amount = new BigDecimal("20000.00"); // 잔액 10000
        CreateTransferRequest request = new CreateTransferRequest(
                fromAccount.getAccountNo(), toAccount.getAccountNo(), amount, "MEMO");

        given(accountRepository.findByAccountNoWithLock(fromAccount.getAccountNo()))
                .willReturn(Optional.of(fromAccount));
        given(accountRepository.findByAccountNoWithLock(toAccount.getAccountNo()))
                .willReturn(Optional.of(toAccount));

        // when & then
        assertThatThrownBy(() -> transferService.transfer(request))
                .isInstanceOf(FinException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.INSUFFICIENT_BALANCE);
    }

    @Test
    @DisplayName("이체 실패 - 화폐 불일치")
    void transfer_fail_different_currency() {
        // given
        Account usdAccount = Account.builder()
                .accountNo("USD-123")
                .currency("USD")
                .accountBalance(BigDecimal.ZERO)
                .dailyTransferLimit(BigDecimal.ZERO)
                .oneTimeTransferLimit(BigDecimal.ZERO)
                .accountCreatedDate(LocalDate.now())
                .build();

        CreateTransferRequest request = new CreateTransferRequest(
                fromAccount.getAccountNo(), usdAccount.getAccountNo(), BigDecimal.TEN, "MEMO");

        given(accountRepository.findByAccountNoWithLock(fromAccount.getAccountNo()))
                .willReturn(Optional.of(fromAccount));
        given(accountRepository.findByAccountNoWithLock(usdAccount.getAccountNo()))
                .willReturn(Optional.of(usdAccount));

        // when & then
        assertThatThrownBy(() -> transferService.transfer(request))
                .isInstanceOf(FinException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.INVALID_CURRENCY);
    }
}
