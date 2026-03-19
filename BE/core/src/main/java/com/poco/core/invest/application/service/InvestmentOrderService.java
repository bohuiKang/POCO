package com.poco.core.invest.application.service;

import com.poco.core.invest.api.request.InvestmentOrderRequest;
import com.poco.core.invest.api.response.*;
import com.poco.core.invest.infrastructure.client.InvestInternalClient;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvestmentOrderService {

    private final InvestInternalClient investInternalClient;
    private final com.poco.core.auth.domain.repository.UserRepository userRepository;

    public void createConnection(Long userId, com.poco.core.invest.api.request.InvestmentAccountConnectionRequest request) {
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 1. Sync user with invest server
        var investUser = investInternalClient.getInvestmentUser(userId);
        if (investUser == null) {
            investUser = investInternalClient.registerUser(userId, user.getName(), user.getPhoneNumber());
        }

        // 2. Create account connection in invest server
        investInternalClient.createAccountConnection(investUser.investmentUserId());
    }
    public PaginationResponse<InvestmentAccountConnectionResponse> getConnectionStatus(Long userId, Pageable pageable) {
        var investUser = investInternalClient.getInvestmentUser(userId);
        if (investUser == null) {
            return PaginationResponse.from(new PageImpl<>(List.of(), pageable, 0));
        }

        var connection = investInternalClient.getConnection(investUser.investmentUserId());
        if (connection == null) {
            return PaginationResponse.from(new PageImpl<>(List.of(), pageable, 0));
        }

        var response = InvestmentAccountConnectionResponse.builder()
                .investmentAccountConnectionId(connection.investmentAccountConnectionId())
                .brokerCode(connection.brokerCode())
                .connectionStatus(connection.connectionStatus())
                .connectedAt(OffsetDateTime.parse(connection.connectedAt()).toLocalDateTime())
                .build();

        return PaginationResponse.from(new PageImpl<>(List.of(response), pageable, 1));
    }

    public InvestmentAccountConnectionResponse getConnectionDetail(Long connectionId) {
        var connection = investInternalClient.getConnectionById(connectionId);
        if (connection == null) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }
        return InvestmentAccountConnectionResponse.builder()
                .investmentAccountConnectionId(connection.investmentAccountConnectionId())
                .brokerCode(connection.brokerCode())
                .connectionStatus(connection.connectionStatus())
                .connectedAt(connection.connectedAt() != null ? OffsetDateTime.parse(connection.connectedAt()).toLocalDateTime() : null)
                .build();
    }

    public void updateConnection(Long connectionId, com.poco.core.invest.api.request.InvestmentAccountConnectionPatchRequest request) {
        investInternalClient.updateConnection(connectionId, request.getConnectionStatus(), request.getAccountAlias());
    }

    public PaginationResponse<InvestmentAccountResponse> getInvestmentAccounts(Long userId, Pageable pageable) {
        var investUser = investInternalClient.getInvestmentUser(userId);
        if (investUser == null) {
            return PaginationResponse.from(new PageImpl<>(List.of(), pageable, 0));
        }

        List<InvestmentAccountResponse> accounts = investInternalClient.getInvestmentAccounts(investUser.investmentUserId()).stream()
                .map(a -> InvestmentAccountResponse.builder()
                        .investmentAccountId(a.investmentAccountId())
                        .accountNo(a.accountNo())
                        .status(a.status())
                        .cashBalance(a.cashBalance())
                        .build())
                .collect(Collectors.toList());

        return PaginationResponse.from(new PageImpl<>(accounts, pageable, accounts.size()));
    }

    public InvestmentAccountResponse getAccountDetail(Long userId, Long accountId) {
        var a = investInternalClient.getInvestmentAccount(accountId);
        if (a == null) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }
        // TODO: Ownership validation if invest-server returns userId/investmentUserId
        
        return InvestmentAccountResponse.builder()
                .investmentAccountId(a.investmentAccountId())
                .accountNo(a.accountNo())
                .status(a.status())
                .cashBalance(a.cashBalance())
                .build();
    }

    public InvestmentOrderResponse placeOrder(InvestmentOrderRequest request) {
        InvestInternalClient.OrderResponse response = investInternalClient.placeOrder(
                request.getInvestmentAccountId(),
                request.getEtfProductId(),
                request.getOrderType().name(),
                request.getQuantity().longValue()
        );
        return mapToResponse(response);
    }
    public EtfPriceResponse getPriceHistory(Long etfProductId, int limit) {
        var response = investInternalClient.getPriceHistory(etfProductId, limit);
        if (response == null) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }

        return EtfPriceResponse.builder()
                .ticker(response.ticker())
                .history(response.history().stream()
                        .map(p -> EtfPriceResponse.PricePoint.builder()
                                .recordedAt(p.recordedAt())
                                .price(p.price())
                                .changeAmount(p.changeAmount())
                                .changeRate(p.changeRate())
                                .build())
                        .collect(Collectors.toList()))
                .build();
    }

    public PaginationResponse<InvestmentOrderResponse> getOrdersByAccount(Long accountId, Pageable pageable) {
        List<InvestmentOrderResponse> orders = investInternalClient.getOrderHistory(accountId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
                
        return PaginationResponse.from(new PageImpl<>(orders, pageable, orders.size()));
    }

    public InvestmentOrderResponse getOrderDetail(Long orderId) {
        var order = investInternalClient.getOrder(orderId);
        if (order == null) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }
        return mapToResponse(order);
    }

    public List<InvestmentHoldingResponse> getHoldings(Long investmentAccountId) {
        return investInternalClient.getHoldings(investmentAccountId).stream()
                .map(h -> InvestmentHoldingResponse.builder()
                        .holdingId(h.holdingId())
                        .etfProductId(h.etfProductId())
                        .quantity(h.quantity().intValue())
                        .averageBuyPrice(h.averagePrice())
                        .build())
                .collect(Collectors.toList());
    }

    public PaginationResponse<EtfProductResponse> getEtfProducts(String keyword, Pageable pageable) {
        List<EtfProductResponse> products = investInternalClient.getAllProducts().stream()
                .filter(p -> keyword == null || p.productName().contains(keyword) || p.ticker().contains(keyword))
                .map(p -> EtfProductResponse.builder()
                        .etfProductId(p.etfProductId())
                        .ticker(p.ticker())
                        .productName(p.productName())
                        .market(p.market())
                        .assetClass(p.assetClass())
                        .currentPrice(p.currentPrice())
                        .priceChangeRate(p.priceChangeRate())
                        .rsi14(p.rsi14())
                        .build())
                .collect(Collectors.toList());

        return PaginationResponse.from(new PageImpl<>(products, pageable, products.size()));
    }

    public EtfProductResponse getEtfProduct(Long etfProductId) {
        var p = investInternalClient.getProduct(etfProductId);
        if (p == null) {
            throw new CustomException(ErrorCode.DATA_NOT_FOUND);
        }
        return EtfProductResponse.builder()
                .etfProductId(p.etfProductId())
                .ticker(p.ticker())
                .productName(p.productName())
                .market(p.market())
                .assetClass(p.assetClass())
                .currentPrice(p.currentPrice())
                .priceChangeRate(p.priceChangeRate())
                .rsi14(p.rsi14())
                .build();
    }

    private InvestmentOrderResponse mapToResponse(InvestInternalClient.OrderResponse order) {
        return InvestmentOrderResponse.builder()
                .investmentOrderId(order.orderId())
                .investmentAccountId(order.investmentAccountId())
                .etfProductId(order.etfProductId())
                .orderType(com.poco.core.invest.domain.model.InvestmentOrder.OrderType.valueOf(order.orderType()))
                .quantity(order.quantity().intValue())
                .price(order.price())
                .totalAmount(order.totalAmount())
                .orderStatus(com.poco.core.invest.domain.model.InvestmentOrder.OrderStatus.valueOf(order.status()))
                .orderedAt(OffsetDateTime.parse(order.orderedAt()).toLocalDateTime())
                .build();
    }
}
