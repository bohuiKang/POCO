package com.poco.fin.accounts.service;

import com.poco.fin.accounts.domain.Account;
import com.poco.fin.accounts.domain.AccountTransaction;
import com.poco.fin.accounts.dto.AccountResponse;
import com.poco.fin.accounts.dto.AccountTransactionResponse;
import com.poco.fin.accounts.dto.CreateAccountRequest;
import com.poco.fin.accounts.repository.AccountRepository;
import com.poco.fin.accounts.repository.AccountTransactionRepository;
import com.poco.fin.global.exception.ErrorCode;
import com.poco.fin.global.exception.FinException;
import com.poco.fin.global.response.PageResponse;
import com.poco.fin.global.util.AccountNoGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@RequiredArgsConstructor
@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final AccountNoGenerator accountNoGenerator;

    @Transactional(readOnly = true)
    public List<AccountResponse> listAccounts(Long userId) {
        return accountRepository.findByUserId(userId).stream()
                .map(AccountResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(Long accountId) {
        return accountRepository.findById(accountId)
                .map(AccountResponse::from)
                .orElseThrow(() -> new FinException(ErrorCode.ACCOUNT_NOT_FOUND));
    }

    @Transactional
    public AccountResponse createAccount(CreateAccountRequest request) {
        String accountNo = accountNoGenerator.generate(request.bankCode());
        Account account = Account.builder()
                .userId(request.userId())
                .bankCode(request.bankCode())
                .bankName(request.bankName())
                .accountNo(accountNo)
                .accountName(request.accountName())
                .accountTypeCode(request.accountTypeCode())
                .accountTypeName(request.accountTypeName())
                .accountCreatedDate(request.accountCreatedDate())
                .accountExpiryDate(request.accountExpiryDate())
                .dailyTransferLimit(request.dailyTransferLimit())
                .oneTimeTransferLimit(request.oneTimeTransferLimit())
                .accountBalance(request.initialBalance())
                .currency(request.currency())
                .build();
        return AccountResponse.from(accountRepository.save(account));
    }

    @Transactional(readOnly = true)
    public PageResponse<AccountTransactionResponse> listTransactions(
            Long accountId, LocalDate from, LocalDate to, int page, int size) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new FinException(ErrorCode.INVALID_DATE_RANGE);
        }
        LocalDate resolvedFrom = from != null ? from : LocalDate.now().minusMonths(1);
        LocalDate resolvedTo = to != null ? to : LocalDate.now();

        return PageResponse.from(
                accountTransactionRepository
                        .findByAccountIdAndTransactionDateBetweenOrderByTransactionDateDescTransactionTimeDesc(
                                accountId, resolvedFrom, resolvedTo, PageRequest.of(page, size))
                        .map(AccountTransactionResponse::from)
        );
    }
}
