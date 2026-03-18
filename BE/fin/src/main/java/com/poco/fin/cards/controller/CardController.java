package com.poco.fin.cards.controller;

import com.poco.fin.cards.dto.CardResponse;
import com.poco.fin.cards.dto.CardTransactionResponse;
import com.poco.fin.cards.dto.CreateCardRequest;
import com.poco.fin.cards.service.CardService;
import com.poco.fin.global.response.ApiResponse;
import com.poco.fin.global.response.PageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@Tag(name = "Card", description = "신용/체크 카드 발급 및 이용내역 조회 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/cards")
public class CardController {

    private final CardService cardService;

    @Operation(summary = "사용자별 카드 목록 조회", description = "특정 사용자가 보유한 모든 카드 목록을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<CardResponse>>> getCards(
            @RequestParam Long userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(cardService.listCards(userId, page, size)));
    }

    @Operation(summary = "카드 상세 정보 조회", description = "카드 ID를 통해 카드의 상세 상태와 연결 계좌 정보를 조회합니다.")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<CardResponse>> getCard(@PathVariable("id") Long id) {
        return ResponseEntity.ok(ApiResponse.ok(cardService.getCard(id)));
    }

    @Operation(summary = "신규 카드 발급", description = "사용자 ID와 상품 ID를 통해 새로운 카드를 발급합니다. CVC는 발급 시점에만 1회 반환됩니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<CardResponse>> issueCard(
            @Valid @RequestBody CreateCardRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(cardService.createCard(request)));
    }

    @Operation(summary = "카드 이용내역 조회", description = "특정 카드의 결제 및 취소 내역을 페이징하여 조회합니다.")
    @GetMapping("/{id}/transactions")
    public ResponseEntity<ApiResponse<PageResponse<CardTransactionResponse>>> getTransactions(
            @PathVariable("id") Long cardId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                cardService.listTransactions(cardId, from, to, page, size)));
    }
}
