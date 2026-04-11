package com.poco.core.card.api.response;

import com.poco.core.card.domain.model.Card;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

@Getter
@Builder
public class CardResponse {
    private Long id;
    private String name;
    private Long linkedAccountId;
    private String cardNo;
    private LocalDate cardExpiryDate;
    private String status;

    public static CardResponse from(Card card) {
        return CardResponse.builder()
                .id(card.getCardId())
                .name("보유 카드") // Placeholder or derived
                .linkedAccountId(card.getLinkedAccountId())
                .cardNo(card.getCardNo())
                .cardExpiryDate(card.getCardExpiryDate())
                .status(card.getStatus())
                .build();
    }
}
