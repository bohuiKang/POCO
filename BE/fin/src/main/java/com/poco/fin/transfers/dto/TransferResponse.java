package com.poco.fin.transfers.dto;

import com.poco.fin.accounts.dto.AccountTransactionResponse;

public record TransferResponse(
        AccountTransactionResponse withdrawal,
        AccountTransactionResponse deposit
) {}
