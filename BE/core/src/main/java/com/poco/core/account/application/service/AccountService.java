package com.poco.core.account.application.service;

import com.poco.core.account.api.response.AccountResponse;
import com.poco.core.account.domain.model.Account;
import com.poco.core.account.domain.repository.AccountRepository;
import com.poco.core.auth.api.facade.AuthQueryFacade;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.transaction.api.response.TransactionResponse;
import com.poco.core.transaction.application.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final AuthQueryFacade authQueryFacade;
    private final TransactionService transactionService;

    @Transactional(readOnly = true)
    public PaginationResponse<AccountResponse> getAccounts(Long userId, Pageable pageable) {
        Long bankUserId = authQueryFacade.getUserById(userId).getBankUserId();
        if (bankUserId == null) {
            return PaginationResponse.of(List.of(), pageable, 0);
        }
        List<Account> accounts = accountRepository.findAllByBankUserId(bankUserId);
        // Simple in-memory pagination for now as repository doesn't support it yet
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), accounts.size());
        
        List<AccountResponse> items = accounts.subList(Math.max(0, Math.min(start, accounts.size())), end).stream()
                .map(AccountResponse::from)
                .collect(Collectors.toList());
        
        return PaginationResponse.of(items, pageable, accounts.size());
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(Long accountId) {
        return accountRepository.findById(accountId)
                .map(AccountResponse::from)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
    }

    @Transactional(readOnly = true)
    public PaginationResponse<TransactionResponse> getTransactions(Long accountId, Pageable pageable) {
        // Delegate to transaction service (need to add accountId filtering there)
        List<TransactionResponse> allTransactions = transactionService.getTransactionsByAccount(accountId);
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), allTransactions.size());
        
        List<TransactionResponse> items = allTransactions.subList(Math.max(0, Math.min(start, allTransactions.size())), end);
        return PaginationResponse.of(items, pageable, allTransactions.size());
    }

    // Keep the old one for internal use if needed, but let's update it to return List for internal
    @Transactional(readOnly = true)
    public List<AccountResponse> getAccounts(Long userId) {
        Long bankUserId = authQueryFacade.getUserById(userId).getBankUserId();
        if (bankUserId == null) {
            return List.of();
        }
        return accountRepository.findAllByBankUserId(bankUserId).stream()
                .map(AccountResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public AccountResponse updateMainAccount(Long userId, Long accountId) {
        Long bankUserId = authQueryFacade.getUserById(userId).getBankUserId();
        if (bankUserId == null) {
            throw new CustomException(ErrorCode.INVALID_INPUT_VALUE, "금융 계정 연동 정보가 없습니다.");
        }

        List<Account> accounts = accountRepository.findAllByBankUserId(bankUserId);
        
        Account targetAccount = null;
        for (Account account : accounts) {
            if (account.getAccountId().equals(accountId)) {
                account.updateMain(true);
                targetAccount = account;
            } else {
                account.updateMain(false);
            }
        }

        if (targetAccount == null) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND, "해당 사용자의 계좌 정보를 찾을 수 없습니다.");
        }

        return AccountResponse.from(targetAccount);
    }
}
