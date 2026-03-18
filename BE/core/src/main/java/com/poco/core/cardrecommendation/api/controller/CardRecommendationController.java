package com.poco.core.cardrecommendation.api.controller;

import com.poco.core.cardrecommendation.api.response.CardRecommendationResponse;
import com.poco.core.cardrecommendation.application.service.CardRecommendationService;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Card Recommendation", description = "카드 추천 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CardRecommendationController {

    private final CardRecommendationService cardRecommendationService;

    @Operation(summary = "사용자 카드 추천 목록 조회", description = "소비 패턴을 기반으로 맞춤형 카드 상품 추천 목록을 조회합니다.")
    @GetMapping("/users/{userId}/card-recommendations")
    public BaseResponse<List<CardRecommendationResponse>> getCardRecommendations(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "5") int limit) {
        return BaseResponse.ok(cardRecommendationService.getRecommendations(userId, limit));
    }
}
