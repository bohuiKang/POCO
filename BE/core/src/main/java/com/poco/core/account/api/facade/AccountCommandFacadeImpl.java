package com.poco.core.account.api.facade;

import com.poco.core.account.domain.model.Account;
import com.poco.core.account.domain.repository.AccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
public class AccountCommandFacadeImpl implements AccountCommandFacade {

    private final AccountRepository accountRepository;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public Long upsertAccount(AccountSyncDto dto) {
        Account account = accountRepository.findByFinAccountIdAndBankUserId(dto.getFinAccountId(), dto.getBankUserId())
                .orElseGet(() -> Account.builder()
                        .bankUserId(dto.getBankUserId())
                        .finAccountId(dto.getFinAccountId())
                        .bankCode(dto.getBankCode())
                        .bankName(dto.getBankName())
                        .accountNo(dto.getAccountNo())
                        .accountName(dto.getAccountName())
                        .accountTypeCode(dto.getAccountTypeCode())
                        .accountTypeName(dto.getAccountTypeName())
                        .currency(dto.getCurrency())
                        .build());

        account.updateBalance(dto.getAccountBalance());
        return accountRepository.saveAndFlush(account).getAccountId();
    }
}
