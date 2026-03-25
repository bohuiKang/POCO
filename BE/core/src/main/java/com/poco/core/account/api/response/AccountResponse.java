package com.poco.core.account.api.response;

import com.poco.core.account.domain.model.Account;
import java.math.BigDecimal;

public class AccountResponse {
    private Long id;
    private String name;
    private String status;
    private String bankCode;
    private String bankName;
    private String accountNo;
    private String accountTypeName;
    private BigDecimal accountBalance;
    private String currency;
    private boolean isMain;

    public AccountResponse() {}

    public AccountResponse(Long id, String name, String status, String bankCode, String bankName, 
                           String accountNo, String accountTypeName, BigDecimal accountBalance,
                           String currency, boolean isMain) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.bankCode = bankCode;
        this.bankName = bankName;
        this.accountNo = accountNo;
        this.accountTypeName = accountTypeName;
        this.accountBalance = accountBalance;
        this.currency = currency;
        this.isMain = isMain;
    }

    // Manual Getters
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getStatus() { return status; }
    public String getBankCode() { return bankCode; }
    public String getBankName() { return bankName; }
    public String getAccountNo() { return accountNo; }
    public String getAccountTypeName() { return accountTypeName; }
    public BigDecimal getAccountBalance() { return accountBalance; }
    public String getCurrency() { return currency; }
    public boolean isMain() { return isMain; }

    public static AccountResponse from(Account account) {
        return AccountResponse.builder()
                .id(account.getAccountId())
                .name(account.getAccountName())
                .status(account.getStatus())
                .bankCode(account.getBankCode())
                .bankName(account.getBankName())
                .accountNo(account.getAccountNo())
                .accountTypeName(account.getAccountTypeName())
                .accountBalance(account.getAccountBalance())
                .currency(account.getCurrency())
                .isMain(account.isMain())
                .build();
    }

    public static AccountResponse from(com.poco.core.account.domain.model.PocoAccount account) {
        return AccountResponse.builder()
                .id(account.getAccountId())
                .name(account.getAccountName())
                .status(account.getStatus())
                .bankCode(account.getBankCode())
                .bankName(account.getBankName())
                .accountNo(account.getAccountNo())
                .accountTypeName("자유입출금") // 원본 데이터가 없으므로 기본값
                .accountBalance(account.getAccountBalance())
                .currency("KRW") // 기본 통화
                .isMain(account.getIsPrimary())
                .build();
    }

    public static AccountResponseBuilder builder() {
        return new AccountResponseBuilder();
    }

    public static class AccountResponseBuilder {
        private Long id;
        private String name;
        private String status;
        private String bankCode;
        private String bankName;
        private String accountNo;
        private String accountTypeName;
        private BigDecimal accountBalance;
        private String currency;
        private boolean isMain;

        public AccountResponseBuilder id(Long id) { this.id = id; return this; }
        public AccountResponseBuilder name(String name) { this.name = name; return this; }
        public AccountResponseBuilder status(String status) { this.status = status; return this; }
        public AccountResponseBuilder bankCode(String bankCode) { this.bankCode = bankCode; return this; }
        public AccountResponseBuilder bankName(String bankName) { this.bankName = bankName; return this; }
        public AccountResponseBuilder accountNo(String accountNo) { this.accountNo = accountNo; return this; }
        public AccountResponseBuilder accountTypeName(String accountTypeName) { this.accountTypeName = accountTypeName; return this; }
        public AccountResponseBuilder accountBalance(BigDecimal accountBalance) { this.accountBalance = accountBalance; return this; }
        public AccountResponseBuilder currency(String currency) { this.currency = currency; return this; }
        public AccountResponseBuilder isMain(boolean isMain) { this.isMain = isMain; return this; }

        public AccountResponse build() {
            return new AccountResponse(id, name, status, bankCode, bankName, accountNo, accountTypeName, accountBalance, currency, isMain);
        }
    }
}
