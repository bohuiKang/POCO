package com.poco.fin.accounts.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Schema(description = "계좌 정보 응답")
public record AccountResponse(
    @Schema(description = "계좌 ID", example = "1") Long accountId,
    @Schema(description = "사용자 ID", example = "1") Long userId,
    @Schema(description = "은행 코드", example = "001") String bankCode,
    @Schema(description = "은행 명", example = "POCO Bank") String bankName,
    @Schema(description = "계좌 번호", example = "001123456789") String accountNo,
    @Schema(description = "계좌 명", example = "모임통장") String accountName,
    @Schema(description = "계좌 유형 코드", example = "1") String accountTypeCode,
    @Schema(description = "계좌 유형 명", example = "저축예금") String accountTypeName,
    @Schema(description = "계좌 개설일") LocalDate accountCreatedDate,
    @Schema(description = "계좌 만기일") LocalDate accountExpiryDate,
    @Schema(description = "1일 이체 한도") BigDecimal dailyTransferLimit,
    @Schema(description = "1회 이체 한도") BigDecimal oneTimeTransferLimit,
    @Schema(description = "계좌 잔액") BigDecimal accountBalance,
    @Schema(description = "최종 거래일") LocalDate lastTransactionDate,
    @Schema(description = "통화 코드") String currency,
    @Schema(description = "상태") String status,
    @Schema(description = "생성 일시") OffsetDateTime createdAt,
    @Schema(description = "수정 일시") OffsetDateTime updatedAt
) {
    public static AccountResponse from(com.poco.fin.accounts.domain.Account a) {
        return new AccountResponse(
            a.getAccountId(), a.getUserId(), a.getBankCode(), a.getBankName(),
            a.getAccountNo(), a.getAccountName(), a.getAccountTypeCode(), a.getAccountTypeName(),
            a.getAccountCreatedDate(), a.getAccountExpiryDate(),
            a.getDailyTransferLimit(), a.getOneTimeTransferLimit(),
            a.getAccountBalance(), a.getLastTransactionDate(),
            a.getCurrency(), a.getStatus(), a.getCreatedAt(), a.getUpdatedAt()
        );
    }
}
