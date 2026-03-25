package com.poco.fin.transfers.service;

import com.poco.fin.accounts.domain.Account;
import com.poco.fin.accounts.domain.AccountTransaction;
import com.poco.fin.accounts.dto.AccountTransactionResponse;
import com.poco.fin.accounts.repository.AccountRepository;
import com.poco.fin.accounts.repository.AccountTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.util.TxUniqueNoGenerator;
import com.poco.fin.transfers.dto.CreateTransferRequest;
import com.poco.fin.transfers.dto.TransferResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@RequiredArgsConstructor
@Service
public class TransferService {

    private final AccountRepository accountRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final TxUniqueNoGenerator txUniqueNoGenerator;

    @Transactional
    public TransferResponse transfer(CreateTransferRequest request) {
        Account from = accountRepository.findByAccountNoWithLock(request.fromAccountNo())
                .orElseThrow(() -> new FinException(ErrorCode.ACCOUNT_NOT_FOUND));
        Account to = accountRepository.findByAccountNoWithLock(request.toAccountNo())
                .orElseThrow(() -> new FinException(ErrorCode.ACCOUNT_NOT_FOUND));

        BigDecimal amount = request.amount();

        // 통화 검증
        if (!from.getCurrency().equals(to.getCurrency())) {
            throw new FinException(ErrorCode.INVALID_CURRENCY);
        }
        // 잔액 검증
        if (from.getAccountBalance().compareTo(amount) < 0) {
            throw new FinException(ErrorCode.INSUFFICIENT_BALANCE);
        }
        // 1회 이체 한도
        if (from.getOneTimeTransferLimit().compareTo(amount) < 0) {
            throw new FinException(ErrorCode.INVALID_TRANSFER_LIMIT);
        }

        LocalDate today = request.transactionDate() != null ? request.transactionDate() : LocalDate.now();
        LocalTime now = request.transactionTime() != null ? request.transactionTime() : LocalTime.now();

        // 출금
        from.changeBalance(amount.negate());
        String withdrawalNo = txUniqueNoGenerator.generateAccountTx();
        AccountTransaction withdrawal = AccountTransaction.builder()
                .accountId(from.getAccountId())
                .transactionUniqueNo(withdrawalNo)
                .transactionDate(today)
                .transactionTime(now)
                .transactionType("WITHDRAWAL_TRANSFER")
                .transactionTypeName("출금이체")
                .transactionAccountNo(to.getAccountNo())
                .transactionBalance(amount)
                .transactionAfterBalance(from.getAccountBalance())
                .transactionSummary(request.memo())
                .build();

        // 입금
        to.changeBalance(amount);
        String depositNo = txUniqueNoGenerator.generateAccountTx();
        AccountTransaction deposit = AccountTransaction.builder()
                .accountId(to.getAccountId())
                .transactionUniqueNo(depositNo)
                .transactionDate(today)
                .transactionTime(now)
                .transactionType("DEPOSIT_TRANSFER")
                .transactionTypeName("입금이체")
                .transactionAccountNo(from.getAccountNo())
                .transactionBalance(amount)
                .transactionAfterBalance(to.getAccountBalance())
                .transactionSummary(request.memo())
                .build();

        accountTransactionRepository.save(withdrawal);
        accountTransactionRepository.save(deposit);

        return new TransferResponse(
                AccountTransactionResponse.from(withdrawal),
                AccountTransactionResponse.from(deposit)
        );
    }
}
