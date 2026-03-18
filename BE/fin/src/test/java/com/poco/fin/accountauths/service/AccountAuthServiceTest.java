package com.poco.fin.accountauths.service;

import com.poco.fin.accountauths.domain.AccountAuth;
import com.poco.fin.accountauths.dto.AccountAuthResponse;
import com.poco.fin.accountauths.dto.CreateAccountAuthRequest;
import com.poco.fin.accountauths.dto.VerifyAccountAuthRequest;
import com.poco.fin.accountauths.repository.AccountAuthRepository;
import com.poco.fin.accounts.domain.Account;
import com.poco.fin.accounts.repository.AccountRepository;
import com.poco.fin.accounts.repository.AccountTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.util.TxUniqueNoGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class AccountAuthServiceTest {

    @InjectMocks
    private AccountAuthService accountAuthService;

    @Mock
    private AccountAuthRepository accountAuthRepository;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private AccountTransactionRepository accountTransactionRepository;

    @Mock
    private TxUniqueNoGenerator txUniqueNoGenerator;

    private Account account;

    @BeforeEach
    void setUp() {
        account = Account.builder()
                .accountId(1L)
                .accountNo("111111111")
                .accountBalance(new BigDecimal("100.00"))
                .currency("KRW")
                .dailyTransferLimit(BigDecimal.ZERO)
                .oneTimeTransferLimit(BigDecimal.ZERO)
                .accountCreatedDate(LocalDate.now())
                .build();
    }

    @Test
    @DisplayName("1원 인증 요청 성공 - 1원 차감 및 인증코드 생성 확인")
    void requestAuth_success() {
        // given
        CreateAccountAuthRequest request = new CreateAccountAuthRequest(1L, "111111111", "MY-TEXT");
        given(accountRepository.findByAccountNoWithLock(any())).willReturn(Optional.of(account));
        given(txUniqueNoGenerator.generateAccountTx()).willReturn("TX-AUTH");
        given(accountAuthRepository.save(any())).willAnswer(invocation -> invocation.getArgument(0));

        // when
        AccountAuthResponse response = accountAuthService.requestAuth(request);

        // then
        assertThat(account.getAccountBalance()).isEqualByComparingTo("99.00");
        assertThat(response.status()).isEqualTo("PENDING");
        assertThat(response.authText()).isEqualTo("MY-TEXT");
        verify(accountAuthRepository).save(any(AccountAuth.class));
    }

    @Test
    @DisplayName("1원 인증 검증 성공")
    void verifyAuth_success() {
        // given
        AccountAuth auth = AccountAuth.builder()
                .userId(1L)
                .accountNo("111111111")
                .authText("MY-TEXT")
                .authCode("1234")
                .transactionUniqueNo("TX-1")
                .expiresAt(OffsetDateTime.now().plusMinutes(5))
                .build();
        
        VerifyAccountAuthRequest request = new VerifyAccountAuthRequest(1L, "MY-TEXT", "1234");
        given(accountAuthRepository.findById(1L)).willReturn(Optional.of(auth));

        // when
        AccountAuthResponse response = accountAuthService.verifyAuth(request);

        // then
        assertThat(response.status()).isEqualTo("VERIFIED");
    }

    @Test
    @DisplayName("1원 인증 검증 실패 - 코드 불일치")
    void verifyAuth_fail_invalid_code() {
        // given
        AccountAuth auth = AccountAuth.builder()
                .userId(1L)
                .accountNo("111111111")
                .authText("MY-TEXT")
                .authCode("1234")
                .transactionUniqueNo("TX-1")
                .expiresAt(OffsetDateTime.now().plusMinutes(5))
                .build();
        
        VerifyAccountAuthRequest request = new VerifyAccountAuthRequest(1L, "MY-TEXT", "9999");
        given(accountAuthRepository.findById(1L)).willReturn(Optional.of(auth));

        // when & then
        assertThatThrownBy(() -> accountAuthService.verifyAuth(request))
                .isInstanceOf(FinException.class)
                .hasFieldOrPropertyWithValue("errorCode", ErrorCode.INVALID_AUTH_CODE);
        assertThat(auth.getStatus()).isEqualTo("FAILED");
    }
}
