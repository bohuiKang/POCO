package com.poco.core.account.application.service;

import com.poco.core.account.api.response.AccountResponse;
import com.poco.core.account.domain.repository.AccountRepository;
import com.poco.core.auth.api.facade.AuthQueryFacade;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final AuthQueryFacade authQueryFacade;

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
}
