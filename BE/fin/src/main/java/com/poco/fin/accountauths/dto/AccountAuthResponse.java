package com.poco.fin.accountauths.dto;

import com.poco.fin.accountauths.domain.AccountAuth;

import java.time.OffsetDateTime;

public record AccountAuthResponse(
        Long accountAuthId,
        Long userId,
        String accountNo,
        String authText,
        String transactionUniqueNo,
        String status,
        String authCode,
        OffsetDateTime expiresAt,
        OffsetDateTime verifiedAt,
        OffsetDateTime createdAt
) {
    public static AccountAuthResponse from(AccountAuth a) {
        return new AccountAuthResponse(
                a.getAccountAuthId(), a.getUserId(), a.getAccountNo(),
                a.getAuthText(), a.getTransactionUniqueNo(),
                a.getStatus(), a.getAuthCode(),
                a.getExpiresAt(), a.getVerifiedAt(), a.getCreatedAt()
        );
    }
}
