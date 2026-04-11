package com.poco.core.cardrecommendation.api.controller;

import com.poco.core.cardrecommendation.api.response.CardRecommendationResponse;
import com.poco.core.cardrecommendation.application.service.CardRecommendationService;
import com.poco.core.global.response.BaseResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import com.poco.core.global.security.LoginUser;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;


@Tag(name = "Card Recommendation", description = "카드 추천 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class CardRecommendationController {

    private final CardRecommendationService cardRecommendationService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 사용자 카드 추천 목록 조회", description = "소비 패턴을 기반으로 맞춤형 카드 상품 추천 목록을 조회합니다. (최대 3개)"
    )
    @GetMapping("/users/{userId}/card-recommendations")
    public BaseResponse<List<CardRecommendationResponse>> getCardRecommendations(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @RequestParam(required = false) String yearMonth) {
        // 추쳍 데이터 조회
        List<CardRecommendationResponse> result = cardRecommendationService.getRecommendations(userId);
        // 없으면 AI 시뮬레이션 실행 (프록시를 통한 별도 트랜잭션)
        if (result.isEmpty()) {
            result = cardRecommendationService.createRecommendations(userId, yearMonth);
        }
        return BaseResponse.ok(result);
    }

    @Operation(summary = "✨ 카드 추천 상세 조회", description = "특정 카드 추천 결과의 예상 혜택 근거 등 상세 내용을 조회합니다.")
    @GetMapping("/card-recommendations/{cardRecommendationId}")
    public BaseResponse<CardRecommendationResponse> getCardRecommendationDetail(
            @LoginUser Long userId,
            @PathVariable Long cardRecommendationId) {
        return BaseResponse.ok(cardRecommendationService.getRecommendationDetail(userId, cardRecommendationId));
    }
}
