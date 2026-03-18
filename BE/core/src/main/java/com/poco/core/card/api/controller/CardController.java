package com.poco.core.card.api.controller;

import com.poco.core.card.api.response.CardResponse;
import com.poco.core.card.api.response.CardTransactionResponse;
import com.poco.core.card.application.service.CardService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Card", description = "금융 카드 조회 API")
@RestController
@RequestMapping("/api/v1/cards")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @Operation(summary = "내 카드 목록 조회", description = "마이데이터로 연동된 본인의 전체 카드 목록을 조회합니다.")
    @GetMapping
    public BaseResponse<List<CardResponse>> getCards(@LoginUser Long userId) {
        return BaseResponse.ok(cardService.getCards(userId));
    }

    @Operation(summary = "카드별 이용 내역 조회", description = "특정 카드의 전체 이용 내역을 최신순으로 조회합니다.")
    @GetMapping("/{cardId}/transactions")
    public BaseResponse<List<CardTransactionResponse>> getTransactions(@PathVariable Long cardId) {
        return BaseResponse.ok(cardService.getTransactions(cardId));
    }
}
