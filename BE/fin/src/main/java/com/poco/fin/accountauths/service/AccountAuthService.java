package com.poco.fin.accountauths.service;

import com.poco.fin.accountauths.domain.AccountAuth;
import com.poco.fin.accountauths.dto.AccountAuthResponse;
import com.poco.fin.accountauths.dto.CreateAccountAuthRequest;
import com.poco.fin.accountauths.dto.VerifyAccountAuthRequest;
import com.poco.fin.accountauths.repository.AccountAuthRepository;
import com.poco.fin.accounts.domain.Account;
import com.poco.fin.accounts.domain.AccountTransaction;
import com.poco.fin.accounts.repository.AccountRepository;
import com.poco.fin.accounts.repository.AccountTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.util.TxUniqueNoGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

@RequiredArgsConstructor
@Service
public class AccountAuthService {

    private static final String COMPANY_TEXT = "POCO";
    private static final BigDecimal ONE_WON = BigDecimal.ONE;

    private final AccountAuthRepository accountAuthRepository;
    private final AccountRepository accountRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final TxUniqueNoGenerator txUniqueNoGenerator;

    @Transactional
    public AccountAuthResponse requestAuth(CreateAccountAuthRequest request) {
        Account account = accountRepository.findByAccountNoWithLock(request.accountNo())
                .orElseThrow(() -> new FinException(ErrorCode.ACCOUNT_NOT_FOUND));

        if (account.getAccountBalance().compareTo(ONE_WON) < 0) {
            throw new FinException(ErrorCode.INSUFFICIENT_BALANCE);
        }

        // 1원 차감
        account.changeBalance(ONE_WON.negate());

        // 4자리 난수 코드 생성
        String authCode = String.format("%04d", (int) (Math.random() * 10000));
        String txNo = txUniqueNoGenerator.generateAccountTx();

        // 거래 내역 기록
        AccountTransaction tx = AccountTransaction.builder()
                .accountId(account.getAccountId())
                .transactionUniqueNo(txNo)
                .transactionDate(LocalDate.now())
                .transactionTime(LocalTime.now())
                .transactionType("WITHDRAWAL_TRANSFER")
                .transactionTypeName("출금이체")
                .transactionAccountNo(null)
                .transactionBalance(ONE_WON)
                .transactionAfterBalance(account.getAccountBalance())
                .transactionSummary(COMPANY_TEXT + " " + authCode)
                .build();
        accountTransactionRepository.save(tx);

        AccountAuth auth = AccountAuth.builder()
                .userId(account.getUserId())
                .accountNo(request.accountNo())
                .authText(request.authText())
                .authCode(authCode)
                .transactionUniqueNo(txNo)
                .expiresAt(OffsetDateTime.now().plusMinutes(5))
                .build();

        return AccountAuthResponse.from(accountAuthRepository.save(auth));
    }

    @Transactional
    public AccountAuthResponse verifyAuth(VerifyAccountAuthRequest request) {
        AccountAuth auth = accountAuthRepository.findById(request.accountAuthId())
                .orElseThrow(() -> new FinException(ErrorCode.ACCOUNT_AUTH_NOT_FOUND));

        if (auth.isExpired()) {
            auth.fail();
            throw new FinException(ErrorCode.ACCOUNT_AUTH_EXPIRED);
        }
        if (!auth.getAuthText().equals(request.authText())) {
            throw new FinException(ErrorCode.INVALID_AUTH_TEXT);
        }
        if (!auth.getAuthCode().equals(request.authCode())) {
            auth.fail();
            throw new FinException(ErrorCode.INVALID_AUTH_CODE);
        }

        auth.verify();
        return AccountAuthResponse.from(auth);
    }
}
