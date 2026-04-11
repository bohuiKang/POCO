package com.poco.fin.cards.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Schema(description = "카드 정보 응답")
public record CardResponse(
    @Schema(description = "카드 ID", example = "1") Long cardId,
    @Schema(description = "사용자 ID", example = "1") Long userId,
    @Schema(description = "연결 계좌 ID", example = "1") Long linkedAccountId,
    @Schema(description = "카드 상품 ID", example = "1") Long cardProductId,
    @Schema(description = "카드 번호", example = "9440123456781234") String cardNo,
    @Schema(description = "CVC (발급 시에만 평문 노출)", example = "123") String cvc,
    @Schema(description = "카드 유효기간") LocalDate cardExpiryDate,
    @Schema(description = "상태") String status,
    @Schema(description = "발급 일시") OffsetDateTime issuedAt,
    @Schema(description = "생성 일시") OffsetDateTime createdAt
) {
    /** 발급 직후 - CVC 평문 포함 */
    public static CardResponse fromWithCvc(com.poco.fin.cards.domain.Card card, String rawCvc) {
        return new CardResponse(
            card.getCardId(),
            card.getUserId(),
            card.getLinkedAccountId(),
            card.getCardProductId(),
            card.getCardNo(),
            rawCvc,
            card.getCardExpiryDate(),
            card.getStatus(),
            card.getIssuedAt(),
            card.getCreatedAt()
        );
    }

    /** 조회 - CVC null */
    public static CardResponse from(com.poco.fin.cards.domain.Card card) {
        return fromWithCvc(card, null);
    }
}
