package com.poco.core.card.api.facade;

import lombok.Builder;
import lombok.Getter;
import java.time.LocalDate;

@Getter
@Builder
public class CardSyncDto {
    private Long bankUserId;
    private Long finCardId;
    private Long linkedAccountId;
    private String cardNo;
    private LocalDate cardExpiryDate;
    private String status;
}
