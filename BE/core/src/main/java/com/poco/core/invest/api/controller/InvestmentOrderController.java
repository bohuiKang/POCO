package com.poco.core.invest.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.invest.api.request.InvestmentAccountConnectionRequest;
import com.poco.core.invest.api.request.InvestmentOrderRequest;
import com.poco.core.invest.api.response.InvestmentAccountConnectionResponse;
import com.poco.core.invest.api.response.InvestmentHoldingResponse;
import com.poco.core.invest.api.response.InvestmentOrderResponse;
import com.poco.core.invest.application.service.InvestmentOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

import java.util.List;

import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.invest.api.response.InvestmentAccountResponse;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Invest Order", description = "가상 투자 주문 및 계좌 관리 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class InvestmentOrderController {

    private final InvestmentOrderService investmentOrderService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "사용자 증권 계좌 연동 상태 조회", description = "사용자의 증권 계좌 연동 상태 목록을 조회합니다.")
    @GetMapping("/users/{userId}/investment-account-connections")
    public BaseResponse<PaginationResponse<InvestmentAccountConnectionResponse>> getConnectionStatus(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            Pageable pageable) {
        return BaseResponse.ok(investmentOrderService.getConnectionStatus(userId, pageable));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "증권 계좌 연동 생성", description = "사용자의 증권 계좌 연동을 생성합니다.")
    @PostMapping("/users/{userId}/investment-account-connections")
    public BaseResponse<Void> createConnection(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @RequestBody InvestmentAccountConnectionRequest request) {
        investmentOrderService.createConnection(userId, request);
        return BaseResponse.ok();
    }

    @Operation(summary = "증권 계좌 연동 상세 조회", description = "특정 증권 계좌 연동 상세 정보를 조회합니다.")
    @GetMapping("/investment-account-connections/{investmentAccountConnectionId}")
    public BaseResponse<InvestmentAccountConnectionResponse> getConnectionDetail(
            @LoginUser Long userId,
            @PathVariable Long investmentAccountConnectionId) {
        return BaseResponse.ok(investmentOrderService.getConnectionDetail(investmentAccountConnectionId));
    }

    @Operation(summary = "증권 계좌 연동 정보 갱신", description = "특정 증권 계좌 연동의 상태 또는 별칭을 갱신합니다.")
    @PatchMapping("/investment-account-connections/{investmentAccountConnectionId}")
    public BaseResponse<Void> updateConnection(
            @LoginUser Long userId,
            @PathVariable Long investmentAccountConnectionId,
            @RequestBody com.poco.core.invest.api.request.InvestmentAccountConnectionPatchRequest request) {
        investmentOrderService.updateConnection(investmentAccountConnectionId, request);
        return BaseResponse.ok();
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "증권 계좌 목록 조회", description = "사용자의 전체 증권 계좌 목록을 조회합니다.")
    @GetMapping("/users/{userId}/investment-accounts")
    public BaseResponse<PaginationResponse<InvestmentAccountResponse>> getInvestmentAccounts(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            Pageable pageable) {
        return BaseResponse.ok(investmentOrderService.getInvestmentAccounts(userId, pageable));
    }

    @Operation(summary = "증권 계좌 상세 조회", description = "특정 증권 계좌의 상세 정보 및 잔액을 조회합니다.")
    @GetMapping("/investment-accounts/{investmentAccountId}")
    public BaseResponse<InvestmentAccountResponse> getAccountDetail(
            @LoginUser Long userId,
            @PathVariable Long investmentAccountId) {
        return BaseResponse.ok(investmentOrderService.getAccountDetail(userId, investmentAccountId));
    }

    @PostMapping("/investment-orders")
    public BaseResponse<InvestmentOrderResponse> placeOrder(
            @LoginUser Long userId,
            @RequestBody InvestmentOrderRequest request) {
        return BaseResponse.ok(investmentOrderService.placeOrder(userId, request));
    }

    @Operation(summary = "증권 계좌 주문 내역 조회", description = "특정 증권 계좌의 가상 매수·매도 주문 내역을 조회합니다.")
    @GetMapping("/investment-accounts/{investmentAccountId}/investment-orders")
    public BaseResponse<PaginationResponse<InvestmentOrderResponse>> getOrdersByAccount(
            @LoginUser Long userId,
            @PathVariable Long investmentAccountId,
            Pageable pageable) {
        return BaseResponse.ok(investmentOrderService.getOrdersByAccount(userId, investmentAccountId, pageable));
    }

    @Operation(summary = "가상 투자 주문 상세 조회", description = "특정 가상 투자 주문의 상세 정보를 조회합니다.")
    @GetMapping("/investment-orders/{investmentOrderId}")
    public BaseResponse<InvestmentOrderResponse> getOrderDetail(
            @LoginUser Long userId,
            @PathVariable Long investmentOrderId) {
        return BaseResponse.ok(investmentOrderService.getOrderDetail(investmentOrderId));
    }

    @Operation(summary = "보유 종목 조회", description = "특정 증권 계좌의 보유 ETF 목록을 조회합니다.")
    @GetMapping("/investment-accounts/{investmentAccountId}/holdings")
    public BaseResponse<List<InvestmentHoldingResponse>> getHoldings(
            @LoginUser Long userId,
            @PathVariable Long investmentAccountId) {
        return BaseResponse.ok(investmentOrderService.getHoldings(userId, investmentAccountId));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 증권 계좌 예수금 동기화", description = "마이데이터 잔액 기준으로 증권 계좌 예수금을 최신화합니다. 증권 탭 진입 시 호출.")
    @PostMapping("/users/{userId}/investment-accounts/sync")
    public BaseResponse<Void> syncInvestmentBalance(
            @PathVariable Long userId,
            @LoginUser Long loginUserId) {
        investmentOrderService.syncInvestmentBalance(userId);
        return BaseResponse.ok();
    }
}
