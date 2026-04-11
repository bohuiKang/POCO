package com.poco.invest.api.controller;

import com.poco.invest.api.request.InternalInvestRequests.*;
import com.poco.invest.api.response.InternalOrderResponses.*;
import com.poco.invest.api.response.InternalOrderResponses.OrderResponse;
import com.poco.invest.api.response.InternalOrderResponses.HoldingResponse;
import com.poco.invest.api.response.InternalOrderResponses.InvestmentAccountResponse;
import com.poco.invest.api.response.InternalProductResponses.*;
import com.poco.invest.api.response.InternalProductResponses.ProductResponse;
import com.poco.invest.api.response.InternalProductResponses.ProductPriceHistoryResponse;
import com.poco.invest.api.response.InternalProductResponses.PricePoint;
import com.poco.invest.application.service.ProductIndicatorService;
import com.poco.invest.domain.model.*;
import com.poco.invest.infrastructure.persistence.*;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/internal/api/v1")
@RequiredArgsConstructor
public class InternalInvestProductController {

    private final EtfProductRepository etfProductRepository;
    private final EtfPriceHistoryRepository etfPriceHistoryRepository;
    private final InvestmentUserRepository investmentUserRepository;
    private final InvestmentAccountRepository investmentAccountRepository;
    private final InvestmentAccountConnectionRepository investmentAccountConnectionRepository;
    private final ProductIndicatorService productIndicatorService;
    private final InvestmentOrderRepository investmentOrderRepository;
    private final InvestmentHoldingRepository investmentHoldingRepository;
    private final com.poco.invest.infrastructure.client.FinTransferClient finTransferClient;

    @GetMapping("/etf-products")
    public List<ProductResponse> getAllProducts() {
        return etfProductRepository.findAll().stream()
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    @GetMapping("/etf-products/recommend")
    public List<ProductResponse> getRecommendedProducts(@RequestParam(defaultValue = "1") int limit) {
        List<EtfProduct> all = etfProductRepository.findAll();
        java.util.Collections.shuffle(all);
        return all.stream()
                .limit(limit)
                .map(this::mapToProductResponse)
                .collect(Collectors.toList());
    }

    @GetMapping("/etf-products/{etfProductId}")
    public ProductResponse getProduct(@PathVariable Long etfProductId) {
        EtfProduct product = etfProductRepository.findById(etfProductId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        
        // Trigger indicator recalculation for the demo
        productIndicatorService.calculateIndicators(etfProductId);
        
        return mapToProductResponse(product);
    }

    @GetMapping("/etf-products/{etfProductId}/price-history")
    public ProductPriceHistoryResponse getPriceHistory(@PathVariable Long etfProductId, @RequestParam(defaultValue = "120") int limit) {
        EtfProduct product = etfProductRepository.findById(etfProductId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));
        
        List<PricePoint> history = etfPriceHistoryRepository.findByEtfProductIdOrderByPriceDateDesc(etfProductId, PageRequest.of(0, limit))
                .stream()
                .map(h -> new PricePoint(h.getPriceDate().toString(), h.getPrice(), h.getChangeAmount(), h.getChangeRate()))
                .collect(Collectors.toList());
        
        return new ProductPriceHistoryResponse(product.getTicker(), history);
    }

    private ProductResponse mapToProductResponse(EtfProduct p) {
        return new ProductResponse(
                p.getId(), p.getTicker(), p.getProductName(), p.getMarket(), p.getAssetClass(),
                p.getCurrentPrice(), p.getPriceChangeRate(), p.getRsi14(),
                p.getMa5(), p.getMa20(), p.getMa60(), p.getMa120()
        );
    }

    @PostMapping("/investment-users")
    public InvestmentUserResponse registerUser(@RequestBody InvestmentUserRegisterRequest request) {
        Long pocoUserId = request.getPocoUserId();
        InvestmentUser user;
        try {
            user = investmentUserRepository.findByPocoUserId(pocoUserId)
                    .orElseGet(() -> investmentUserRepository.save(InvestmentUser.builder()
                            .pocoUserId(pocoUserId)
                            .name(request.getName())
                            .phoneNumber(request.getPhoneNumber())
                            .status(InvestmentUser.UserStatus.ACTIVE)
                            .build()));
        } catch (org.springframework.dao.DataIntegrityViolationException e) {
            // 동시성(Race Condition)으로 인해 이미 다른 스레드에서 생성한 경우, 다시 조회하여 반환
            user = investmentUserRepository.findByPocoUserId(pocoUserId)
                    .orElseThrow(() -> new IllegalArgumentException("User not found after duplicate key exception"));
        }
        
        return new InvestmentUserResponse(user.getId(), user.getPocoUserId(), user.getName(), user.getPhoneNumber(), user.getStatus().name());
    }

    @GetMapping("/investment-users")
    public InvestmentUserResponse getInvestmentUser(@RequestParam Long pocoUserId) {
        InvestmentUser user = investmentUserRepository.findByPocoUserId(pocoUserId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return new InvestmentUserResponse(user.getId(), user.getPocoUserId(), user.getName(), user.getPhoneNumber(), user.getStatus().name());
    }

    @PostMapping("/investment-account-connections")
    public AccountConnectionResponse createConnection(@RequestBody AccountConnectionRequest request) {
        Long investmentUserId = request.getInvestmentUserId();
        InvestmentUser user = investmentUserRepository.findById(investmentUserId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        // 이미 연동된 경우 기존 연동 반환 (중복 INSERT 방지)
        InvestmentAccountConnection connection = investmentAccountConnectionRepository
                .findByInvestmentUserId(investmentUserId)
                .orElseGet(() -> investmentAccountConnectionRepository.save(
                        InvestmentAccountConnection.builder()
                                .investmentUser(user)
                                .brokerCode(request.getBrokerCode() != null ? request.getBrokerCode() : "238")
                                .connectionStatus("CONNECTED")
                                .connectedAt(LocalDateTime.now())
                                .build()
                ));

        // investment_account 자동 생성 또는 업데이트
        String finAccountNo = request.getFinAccountNo();
        String accountName = user.getName() + "의 미래에셋 증권계좌";
        String accountNo = finAccountNo != null ? finAccountNo : "INVEST-" + investmentUserId;

        if (!investmentAccountRepository.existsByInvestmentUserId(investmentUserId)) {
            // 최초 연동: 신규 생성
            investmentAccountRepository.save(InvestmentAccount.builder()
                    .investmentUser(user)
                    .accountNo(accountNo)
                    .accountName(accountName)
                    .finAccountNo(finAccountNo)
                    .cashBalance(java.math.BigDecimal.ZERO)
                    .status("ACTIVE")
                    .build());
        } else {
            // 재연동: 실제 계좌번호로 업데이트 (이전에 KSD- 형태로 잘못 생성된 경우 포함)
            investmentAccountRepository.updateAccountInfoByUserId(investmentUserId, accountNo, accountName, finAccountNo);
        }

        return new AccountConnectionResponse(connection.getId(), user.getId(), connection.getBrokerCode(), connection.getConnectionStatus(), connection.getConnectedAt().toString());
    }

    @GetMapping("/investment-account-connections")
    public AccountConnectionResponse getConnection(@RequestParam Long investmentUserId) {
        InvestmentAccountConnection connection = investmentAccountConnectionRepository.findByInvestmentUserId(investmentUserId)
                .orElseThrow(() -> new IllegalArgumentException("Connection not found"));
        return new AccountConnectionResponse(connection.getId(), investmentUserId, connection.getBrokerCode(), connection.getConnectionStatus(), connection.getConnectedAt().toString());
    }

    @PostMapping("/investment-orders")
    @jakarta.transaction.Transactional
    public OrderResponse placeOrder(@RequestBody OrderRequest request) {
        InvestmentAccount account = investmentAccountRepository.findById(request.getInvestmentAccountId())
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        
        EtfProduct product = etfProductRepository.findById(request.getEtfProductId())
                .orElseThrow(() -> new IllegalArgumentException("Invalid ETF Product ID"));

        String orderType = request.getSide();
        if (orderType == null || orderType.isBlank()) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, "orderType(side) is required");
        }

        // currentPrice가 null이거나 0이면 request.price 사용, 그것도 없으면 0
        BigDecimal unitPrice = (product.getCurrentPrice() != null && product.getCurrentPrice().compareTo(BigDecimal.ZERO) > 0)
                ? product.getCurrentPrice()
                : (request.getPrice() != null ? request.getPrice() : BigDecimal.ZERO);

        BigDecimal totalAmount = unitPrice.multiply(BigDecimal.valueOf(request.getQuantity()));

        try {
            if ("BUY".equalsIgnoreCase(orderType)) {
                account.deductBalance(totalAmount);
                InvestmentHolding holding = investmentHoldingRepository.findByInvestmentAccountIdAndEtfProductId(account.getId(), product.getId())
                        .orElseGet(() -> InvestmentHolding.builder()
                                .investmentAccount(account)
                                .etfProduct(product)
                                .quantity(0)
                                .averageBuyPrice(BigDecimal.ZERO)
                                .build());
                holding.updateHolding(request.getQuantity().intValue(), unitPrice);
                investmentHoldingRepository.save(holding);
            } else if ("SELL".equalsIgnoreCase(orderType)) {
                InvestmentHolding holding = investmentHoldingRepository.findByInvestmentAccountIdAndEtfProductId(account.getId(), product.getId())
                        .orElseThrow(() -> new IllegalArgumentException("No holdings to sell"));
                holding.updateHolding(-request.getQuantity().intValue(), unitPrice);
                account.addBalance(totalAmount);
                if (holding.getQuantity() == 0) {
                    investmentHoldingRepository.delete(holding);
                } else {
                    investmentHoldingRepository.save(holding);
                }
            }
        } catch (IllegalArgumentException e) {
            throw new org.springframework.web.server.ResponseStatusException(
                    org.springframework.http.HttpStatus.BAD_REQUEST, e.getMessage());
        }

        InvestmentOrder order = InvestmentOrder.builder()
                .investmentAccount(account)
                .etfProduct(product)
                .orderType(orderType.toUpperCase())
                .quantity(request.getQuantity().intValue())
                .price(unitPrice)
                .totalAmount(totalAmount)
                .orderStatus("FILLED")
                .orderedAt(LocalDateTime.now())
                .build();
        
        investmentOrderRepository.save(order);
        investmentAccountRepository.save(account);

        // 금융망에 이체 기록 (미래에셋 ↔ 한국예탁결제원)
        finTransferClient.recordEtfTransaction(
                account.getFinAccountNo(),
                orderType.toUpperCase(),
                totalAmount,
                product.getTicker(),
                request.getQuantity().intValue()
        );


        return new OrderResponse(
                order.getId(), 
                account.getId(), 
                product.getId(), 
                product.getTicker(), 
                order.getOrderType(), 
                order.getPrice(), 
                order.getQuantity().longValue(), 
                order.getTotalAmount(), 
                order.getOrderStatus(), 
                order.getOrderedAt().toString()
        );
    }

    @GetMapping("/investment-orders/{investmentAccountId}/holdings")
    public List<HoldingResponse> getHoldings(@PathVariable Long investmentAccountId) {
        return investmentHoldingRepository.findByInvestmentAccountId(investmentAccountId).stream()
                .map(h -> new HoldingResponse(
                        h.getId(), 
                        h.getEtfProduct().getId(), 
                        h.getEtfProduct().getTicker(), 
                        h.getQuantity().longValue(), 
                        h.getAverageBuyPrice()
                ))
                .collect(Collectors.toList());
    }

    @GetMapping("/investment-orders")
    public List<OrderResponse> getOrderHistory(@RequestParam Long investmentAccountId) {
        return investmentOrderRepository.findByInvestmentAccountIdOrderByOrderedAtDesc(investmentAccountId).stream()
                .map(o -> new OrderResponse(
                        o.getId(), 
                        investmentAccountId, 
                        o.getEtfProduct().getId(), 
                        o.getEtfProduct().getTicker(), 
                        o.getOrderType(), 
                        o.getPrice(), 
                        o.getQuantity().longValue(), 
                        o.getTotalAmount(), 
                        o.getOrderStatus(), 
                        o.getOrderedAt().toString()
                ))
                .collect(Collectors.toList());
    }

    @GetMapping("/investment-accounts")
    public List<InvestmentAccountResponse> getInvestmentAccounts(@RequestParam Long investmentUserId) {
        return investmentAccountRepository.findByInvestmentUserId(investmentUserId).stream()
                .map(this::mapToAccountResponse)
                .collect(Collectors.toList());
    }

    @GetMapping("/investment-accounts/{investmentAccountId}")
    public InvestmentAccountResponse getInvestmentAccount(@PathVariable Long investmentAccountId) {
        InvestmentAccount account = investmentAccountRepository.findById(investmentAccountId)
                .orElseThrow(() -> new IllegalArgumentException("Account not found"));
        return mapToAccountResponse(account);
    }

    private InvestmentAccountResponse mapToAccountResponse(InvestmentAccount a) {
        return new InvestmentAccountResponse(a.getId(), a.getInvestmentUser().getId(), a.getAccountNo(), a.getStatus(), a.getCashBalance());
    }

    @PatchMapping("/investment-accounts/{investmentAccountId}/cash-balance")
    @jakarta.transaction.Transactional
    @Operation(summary = "예수금 동기화", description = "마이데이터 동기화 시 증권 계좌 예수금을 갱신합니다.")
    public InvestmentAccountResponse syncCashBalance(
            @PathVariable Long investmentAccountId,
            @RequestBody java.util.Map<String, Object> body) {
        InvestmentAccount account = investmentAccountRepository.findById(investmentAccountId)
                .orElseThrow(() -> new IllegalArgumentException("Account not found: " + investmentAccountId));
        BigDecimal newBalance = new BigDecimal(body.get("cashBalance").toString());
        account.updateCashBalance(newBalance);
        investmentAccountRepository.save(account);
        return mapToAccountResponse(account);
    }

    /**
     * 스윕 이체 완료 후 core 서버가 호출 — pocoUserId 기반으로 예수금 충전
     * POST /internal/api/v1/investment-accounts/by-poco-user/{pocoUserId}/add-cash
     * body: { "amount": 500000 }
     */
    @PatchMapping("/investment-accounts/by-poco-user/{pocoUserId}/add-cash")
    @jakarta.transaction.Transactional
    @Operation(summary = "예수금 충전 (스윕)", description = "스윕 이체 완료 시 pocoUserId로 해당 유저의 투자계좌 예수금을 충전합니다.")
    public org.springframework.http.ResponseEntity<Void> addCashByPocoUser(
            @PathVariable Long pocoUserId,
            @RequestBody java.util.Map<String, Object> body) {
        try {
            BigDecimal amount = new BigDecimal(body.get("amount").toString());
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                return org.springframework.http.ResponseEntity.badRequest().build();
            }
            InvestmentUser investUser = investmentUserRepository.findByPocoUserId(pocoUserId)
                    .orElseGet(() -> {
                        // 스윕 최초 실행 시 자동 가입 처리
                        InvestmentUser newUser = InvestmentUser.builder()
                                .pocoUserId(pocoUserId)
                                .name("POCO 유저") // 임의의 이름
                                .status(InvestmentUser.UserStatus.ACTIVE)
                                .build();
                        return investmentUserRepository.save(newUser);
                    });

            List<InvestmentAccount> accounts = investmentAccountRepository.findByInvestmentUserId(investUser.getId());
            InvestmentAccount account;
            if (accounts.isEmpty()) {
                account = InvestmentAccount.builder()
                        .investmentUser(investUser)
                        .accountNo("SAND-" + (System.currentTimeMillis() % 1000000))
                        .accountName("내 POCO 투자계좌")
                        .cashBalance(BigDecimal.ZERO)
                        .status("ACTIVE")
                        .build();
                account = investmentAccountRepository.save(account);
            } else {
                account = accounts.get(0);
            }
            account.addBalance(amount);
            investmentAccountRepository.save(account);
            return org.springframework.http.ResponseEntity.ok().build();
        } catch (Exception e) {
            // 충전 실패는 스윕 이체 전체를 롤백하지 않음
            return org.springframework.http.ResponseEntity.ok().build();
        }
    }
}
