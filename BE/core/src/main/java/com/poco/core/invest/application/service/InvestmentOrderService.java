package com.poco.core.invest.application.service;

import com.poco.core.invest.api.request.InvestmentOrderRequest;
import com.poco.core.invest.api.response.*;
import com.poco.core.invest.infrastructure.client.InvestInternalClient;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InvestmentOrderService {

    private final InvestInternalClient investInternalClient;
    private final com.poco.core.auth.domain.repository.UserRepository userRepository;
    private final com.poco.core.certificate.application.service.VerificationTokenService verificationTokenService;
    private final com.poco.core.account.domain.repository.AccountRepository accountRepository;

    /** 지원하는 증권사 bankCode 목록 (우선순위 순) */
    private static final List<String> SECURITIES_BANK_CODES = List.of(
            "240", // 삼성증권
            "238", // 미래에셋증권
            "278", // 신한투자증권
            "247", // NH투자증권
            "243", // 한국투자증권
            "264", // 키움증권
            "290"  // KB증권
    );

    public void createConnection(Long userId, com.poco.core.invest.api.request.InvestmentAccountConnectionRequest request) {
        // 0. 단기 인증 토큰 검증 및 즉시 소진
        verificationTokenService.verifyAndConsumeToken(userId, request.getVerificationToken(), "INVEST_CONNECTION");

        var user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "사용자를 찾을 수 없습니다."));

        try {
            // 1. Sync user with invest server
            var investUser = investInternalClient.getInvestmentUser(userId);
            if (investUser == null) {
                investUser = investInternalClient.registerUser(userId, user.getName(), user.getPhoneNumber());
            }

            // 2. 보유 증권 계좌번호 조회 (삼성/미래에셋 등 우선순위 탐색)
            String finAccountNo = null;
            String usedBrokerCode = "240";
            if (user.getBankUserId() != null) {
                for (String code : SECURITIES_BANK_CODES) {
                    var found = accountRepository.findFirstByBankUserIdAndBankCode(user.getBankUserId(), code);
                    if (found.isPresent()) {
                        finAccountNo = found.get().getAccountNo();
                        usedBrokerCode = code;
                        break;
                    }
                }
            }

            // 3. Create account connection in invest server
            investInternalClient.createAccountConnection(investUser.investmentUserId(), usedBrokerCode, finAccountNo);
        } catch (Exception e) {
            throw new CustomException(ErrorCode.EXTERNAL_SERVER_ERROR, "증권 서버 연동에 실패했습니다. 잠시 후 다시 시도해주세요.");
        }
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
                .connectedAt(connection.connectedAt() != null ? LocalDateTime.parse(connection.connectedAt()) : null)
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
                .connectedAt(connection.connectedAt() != null ? LocalDateTime.parse(connection.connectedAt()) : null)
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
        validateAccountOwnership(userId, accountId);
        var a = investInternalClient.getInvestmentAccount(accountId);
        return InvestmentAccountResponse.builder()
                .investmentAccountId(a.investmentAccountId())
                .accountNo(a.accountNo())
                .status(a.status())
                .cashBalance(a.cashBalance())
                .build();
    }

    public InvestmentOrderResponse placeOrder(Long userId, InvestmentOrderRequest request) {
        validateAccountOwnership(userId, request.getInvestmentAccountId());
        InvestInternalClient.OrderResponse response = investInternalClient.placeOrder(
                request.getInvestmentAccountId(),
                request.getEtfProductId(),
                request.getOrderType().name(),
                request.getQuantity().longValue(),
                request.getPrice()  // Invest 서버 currentPrice가 null일 때 fallback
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

    public PaginationResponse<InvestmentOrderResponse> getOrdersByAccount(Long userId, Long accountId, Pageable pageable) {
        validateAccountOwnership(userId, accountId);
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

    public List<InvestmentHoldingResponse> getHoldings(Long userId, Long investmentAccountId) {
        validateAccountOwnership(userId, investmentAccountId);

        // 보유 ETF 목록에 productName을 함께 반환하기 위해 상품 목록을 Map으로 조회
        java.util.Map<Long, InvestInternalClient.ProductResponse> productMap =
                investInternalClient.getAllProducts().stream()
                        .collect(java.util.stream.Collectors.toMap(
                                InvestInternalClient.ProductResponse::etfProductId,
                                p -> p
                        ));

        return investInternalClient.getHoldings(investmentAccountId).stream()
                .map(h -> {
                    InvestInternalClient.ProductResponse product = productMap.get(h.etfProductId());
                    return InvestmentHoldingResponse.builder()
                            .holdingId(h.holdingId())
                            .etfProductId(h.etfProductId())
                            .ticker(h.ticker())
                            .productName(product != null ? product.productName() : h.ticker())
                            .quantity(h.quantity().intValue())
                            .averageBuyPrice(h.averagePrice())
                            .build();
                })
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
                        .ma5(p.ma5())
                        .ma20(p.ma20())
                        .ma60(p.ma60())
                        .ma120(p.ma120())
                        .build())
                .collect(Collectors.toList());

        return PaginationResponse.from(new PageImpl<>(products, pageable, products.size()));
    }

    public List<EtfProductResponse> getRecommendedEtfProducts(int limit) {
        return investInternalClient.getRecommendedProducts(limit).stream()
                .map(p -> EtfProductResponse.builder()
                        .etfProductId(p.etfProductId())
                        .ticker(p.ticker())
                        .productName(p.productName())
                        .market(p.market())
                        .assetClass(p.assetClass())
                        .currentPrice(p.currentPrice())
                        .priceChangeRate(p.priceChangeRate())
                        .rsi14(p.rsi14())
                        .ma5(p.ma5())
                        .ma20(p.ma20())
                        .ma60(p.ma60())
                        .ma120(p.ma120())
                        .build())
                .collect(Collectors.toList());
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
                .ma5(p.ma5())
                .ma20(p.ma20())
                .ma60(p.ma60())
                .ma120(p.ma120())
                .build();
    }

    private void validateAccountOwnership(Long userId, Long accountId) {
        var investUser = investInternalClient.getInvestmentUser(userId);
        if (investUser == null) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        var account = investInternalClient.getInvestmentAccount(accountId);
        if (account == null || !account.investmentUserId().equals(investUser.investmentUserId())) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
    }

    private InvestmentOrderResponse mapToResponse(InvestInternalClient.OrderResponse order) {
        com.poco.core.invest.domain.model.InvestmentOrder.OrderStatus status;
        try {
            status = com.poco.core.invest.domain.model.InvestmentOrder.OrderStatus.valueOf(order.status());
        } catch (IllegalArgumentException e) {
            log.warn("Unknown OrderStatus '{}' from invest server, defaulting to COMPLETED", order.status());
            status = com.poco.core.invest.domain.model.InvestmentOrder.OrderStatus.COMPLETED;
        }
        return InvestmentOrderResponse.builder()
                .investmentOrderId(order.orderId())
                .investmentAccountId(order.investmentAccountId())
                .etfProductId(order.etfProductId())
                .orderType(com.poco.core.invest.domain.model.InvestmentOrder.OrderType.valueOf(order.orderType()))
                .quantity(order.quantity().intValue())
                .price(order.price())
                .totalAmount(order.totalAmount())
                .orderStatus(status)
                .orderedAt(order.orderedAt() != null ? LocalDateTime.parse(order.orderedAt()) : null)
                .build();
    }

    public void syncInvestmentBalance(Long userId) {
        // 1. invest 서버 유저 조회
        var investUser = investInternalClient.getInvestmentUser(userId);
        if (investUser == null) {
            return; // 증권 연동 없으면 스킵
        }

        // 2. invest 계좌 목록 조회
        var accounts = investInternalClient.getInvestmentAccounts(investUser.investmentUserId());
        if (accounts == null || accounts.isEmpty()) {
            return;
        }

        // 3. fin 서버에서 bankCode=238(미래에셋) 계좌 잔액 조회 (poco_core.accounts에 이미 동기화된 값 활용)
        var user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND, "사용자를 찾을 수 없습니다."));

        if (user.getBankUserId() == null) {
            return;
        }

        // 증권사 계좌 탐색 (삼성/미래에셋 등 우선순위 순)
        java.util.Optional<com.poco.core.account.domain.model.Account> securitiesAccount = java.util.Optional.empty();
        for (String code : SECURITIES_BANK_CODES) {
            securitiesAccount = accountRepository.findFirstByBankUserIdAndBankCode(user.getBankUserId(), code);
            if (securitiesAccount.isPresent()) break;
        }
        if (securitiesAccount.isEmpty()) {
            log.warn("[invest sync] no securities account found for userId={}", userId);
            return;
        }

        java.math.BigDecimal balance = securitiesAccount.get().getAccountBalance() != null
                ? securitiesAccount.get().getAccountBalance()
                : java.math.BigDecimal.ZERO;

        // 4. invest 계좌 예수금 갱신 (첫 번째 계좌 기준)
        Long investmentAccountId = accounts.get(0).investmentAccountId();
        try {
            investInternalClient.syncCashBalance(investmentAccountId, balance);
        } catch (Exception e) {
            // 동기화 실패 시 로그만 남기고 정상 응답 유지 (non-blocking)
            log.warn("invest cashBalance sync failed for accountId={}: {}", investmentAccountId, e.getMessage());
        }
    }
}
