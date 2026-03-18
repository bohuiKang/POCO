package com.poco.core.account.api.facade;

import lombok.Builder;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@Builder
public class AccountSyncDto {
    private Long bankUserId;
    private Long finAccountId;
    private String bankCode;
    private String bankName;
    private String accountNo;
    private String accountName;
    private String accountTypeCode;
    private String accountTypeName;
    private String currency;
    private BigDecimal accountBalance;
}
