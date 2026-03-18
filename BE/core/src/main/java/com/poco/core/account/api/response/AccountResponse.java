package com.poco.core.account.api.response;

import com.poco.core.account.domain.model.Account;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class AccountResponse {
    private Long accountId;
    private String bankCode;
    private String bankName;
    private String accountNo;
    private String accountName;
    private String accountTypeName;
    private BigDecimal accountBalance;

    public static AccountResponse from(Account account) {
        return AccountResponse.builder()
                .accountId(account.getAccountId())
                .bankCode(account.getBankCode())
                .bankName(account.getBankName())
                .accountNo(account.getAccountNo())
                .accountName(account.getAccountName())
                .accountTypeName(account.getAccountTypeName())
                .accountBalance(account.getAccountBalance())
                .build();
    }
}
