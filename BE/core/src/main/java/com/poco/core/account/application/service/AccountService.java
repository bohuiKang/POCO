package com.poco.core.account.application.service;

import com.poco.core.account.api.response.AccountResponse;
import com.poco.core.account.domain.model.PocoAccount;
import com.poco.core.account.domain.repository.PocoAccountRepository;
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
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final PocoAccountRepository pocoAccountRepository;
    private final TransactionService transactionService;

    // 증권사 계좌 제외 키워드 (AI budget_repository.py와 동일 기준)
    private static final Set<String> SECURITIES_KEYWORDS = Set.of("증권", "투자", "자산운용");

    private boolean isSecuritiesAccount(PocoAccount account) {
        String bankName = account.getBankName();
        if (bankName == null) return false;
        return SECURITIES_KEYWORDS.stream().anyMatch(bankName::contains);
    }

    @Transactional(readOnly = true)
    public PaginationResponse<AccountResponse> getAccounts(Long userId, Pageable pageable) {
        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId).stream()
                .filter(a -> !isSecuritiesAccount(a))  // 증권 계좌 제외
                .collect(Collectors.toList());

        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), accounts.size());

        List<AccountResponse> items = accounts.subList(Math.max(0, Math.min(start, accounts.size())), end).stream()
                .map(AccountResponse::from)
                .collect(Collectors.toList());

        return PaginationResponse.of(items, pageable, accounts.size());
    }

    @Transactional(readOnly = true)
    public AccountResponse getAccount(Long accountId) {
        return pocoAccountRepository.findById(accountId)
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
        return pocoAccountRepository.findAllByUserId(userId).stream()
                .filter(a -> !isSecuritiesAccount(a))  // 증권 계좌 제외
                .map(AccountResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public AccountResponse updateMainAccount(Long userId, Long accountId) {
        List<PocoAccount> accounts = pocoAccountRepository.findAllByUserId(userId);
        
        PocoAccount targetAccount = null;
        for (PocoAccount account : accounts) {
            if (account.getAccountId().equals(accountId)) {
                account.markAsPrimary();
                targetAccount = account;
            } else {
                account.markAsNonPrimary();
            }
        }

        if (targetAccount == null) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND, "해당 사용자의 계좌 정보를 찾을 수 없습니다.");
        }

        pocoAccountRepository.save(targetAccount);
        // To save others normally we'd need to saveAll or persistence context handles it if they were modified.
        
        return AccountResponse.from(targetAccount);
    }
}
