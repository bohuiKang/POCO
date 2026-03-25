package com.poco.core.invest.infrastructure.client;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class InvestInternalClient {

    private final RestTemplate restTemplate;

    @Value("${invest.api.url}")
    private String baseUrl;

    public InvestmentUserResponse registerUser(Long pocoUserId, String name, String phoneNumber) {
        try {
            String url = baseUrl + "/internal/api/v1/investment-users";
            InvestmentUserRequest request = new InvestmentUserRequest(pocoUserId, name, phoneNumber);
            return restTemplate.postForObject(url, request, InvestmentUserResponse.class);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            throw new RuntimeException("invest-server registerUser failed: " + e.getStatusCode() + " " + e.getResponseBodyAsString(), e);
        }
    }

    public InvestmentUserResponse getInvestmentUser(Long userId) {
        try {
            String url = baseUrl + "/internal/api/v1/investment-users?pocoUserId=" + userId;
            return restTemplate.getForObject(url, InvestmentUserResponse.class);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            return null;
        }
    }

    public AccountConnectionResponse createAccountConnection(Long investmentUserId, String brokerCode, String finAccountNo) {
        try {
            String url = baseUrl + "/internal/api/v1/investment-account-connections";
            AccountConnectionRequest request = new AccountConnectionRequest(investmentUserId, brokerCode, finAccountNo);
            return restTemplate.postForObject(url, request, AccountConnectionResponse.class);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            throw new RuntimeException("invest-server createAccountConnection failed: " + e.getStatusCode() + " " + e.getResponseBodyAsString(), e);
        }
    }

    public AccountConnectionResponse getConnection(Long investmentUserId) {
        try {
            String url = baseUrl + "/internal/api/v1/investment-account-connections?investmentUserId=" + investmentUserId;
            return restTemplate.getForObject(url, AccountConnectionResponse.class);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            return null;
        }
    }

    public OrderResponse placeOrder(Long investmentAccountId, Long etfProductId, String orderType, Long quantity, java.math.BigDecimal price) {
        String url = baseUrl + "/internal/api/v1/investment-orders";
        var body = new java.util.HashMap<String, Object>();
        body.put("investmentAccountId", investmentAccountId);
        body.put("etfProductId", etfProductId);
        body.put("side", orderType);   // Invest 서버 OrderRequest.side 필드와 일치
        body.put("quantity", quantity);
        if (price != null) body.put("price", price);
        return restTemplate.postForObject(url, body, OrderResponse.class);
    }

    public List<HoldingResponse> getHoldings(Long investmentAccountId) {
        String url = baseUrl + "/internal/api/v1/investment-orders/" + investmentAccountId + "/holdings";
        HoldingResponse[] response = restTemplate.getForObject(url, HoldingResponse[].class);
        return response != null ? Arrays.asList(response) : List.of();
    }

    public List<OrderResponse> getOrderHistory(Long investmentAccountId) {
        String url = baseUrl + "/internal/api/v1/investment-orders?investmentAccountId=" + investmentAccountId;
        OrderResponse[] response = restTemplate.getForObject(url, OrderResponse[].class);
        return response != null ? Arrays.asList(response) : List.of();
    }

    public OrderResponse getOrder(Long orderId) {
        String url = baseUrl + "/internal/api/v1/investment-orders/" + orderId;
        return restTemplate.getForObject(url, OrderResponse.class);
    }

    public List<InvestmentAccountResponse> getInvestmentAccounts(Long investmentUserId) {
        String url = baseUrl + "/internal/api/v1/investment-accounts?investmentUserId=" + investmentUserId;
        InvestmentAccountResponse[] response = restTemplate.getForObject(url, InvestmentAccountResponse[].class);
        return response != null ? Arrays.asList(response) : List.of();
    }

    public InvestmentAccountResponse getInvestmentAccount(Long investmentAccountId) {
        String url = baseUrl + "/internal/api/v1/investment-accounts/" + investmentAccountId;
        return restTemplate.getForObject(url, InvestmentAccountResponse.class);
    }

    public ProductResponse getProduct(Long etfProductId) {
        String url = baseUrl + "/internal/api/v1/etf-products/" + etfProductId;
        return restTemplate.getForObject(url, ProductResponse.class);
    }

    public AccountConnectionResponse getConnectionById(Long connectionId) {
        try {
            String url = baseUrl + "/internal/api/v1/investment-account-connections/" + connectionId;
            return restTemplate.getForObject(url, AccountConnectionResponse.class);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            return null;
        }
    }

    public void updateConnection(Long connectionId, String status, String accountAlias) {
        String url = baseUrl + "/internal/api/v1/investment-account-connections/" + connectionId;
        Map<String, String> body = new java.util.HashMap<>();
        if (status != null) body.put("connectionStatus", status);
        if (accountAlias != null) body.put("accountAlias", accountAlias);
        restTemplate.patchForObject(url, body, Void.class);
    }

    public ProductPriceHistoryResponse getPriceHistory(Long etfProductId, int limit) {
        String url = baseUrl + "/internal/api/v1/etf-products/" + etfProductId + "/price-history?limit=" + limit;
        return restTemplate.getForObject(url, ProductPriceHistoryResponse.class);
    }

    public List<ProductResponse> getAllProducts() {
        String url = baseUrl + "/internal/api/v1/etf-products";
        ProductResponse[] response = restTemplate.getForObject(url, ProductResponse[].class);
        return response != null ? Arrays.asList(response) : List.of();
    }

    public void syncCashBalance(Long investmentAccountId, java.math.BigDecimal balance) {
        try {
            String url = baseUrl + "/internal/api/v1/investment-accounts/" + investmentAccountId + "/cash-balance";
            Map<String, Object> body = Map.of("cashBalance", balance);
            restTemplate.patchForObject(url, body, Void.class);
        } catch (HttpClientErrorException | HttpServerErrorException e) {
            throw new RuntimeException("invest-server syncCashBalance failed: " + e.getStatusCode(), e);
        }
    }

    public List<ProductResponse> getRecommendedProducts(int limit) {
        String url = baseUrl + "/internal/api/v1/etf-products/recommend?limit=" + limit;
        ProductResponse[] response = restTemplate.getForObject(url, ProductResponse[].class);
        return response != null ? Arrays.asList(response) : List.of();
    }

    // Inner classes for DTOs (simplified for client use)
    public record InvestmentUserRequest(Long pocoUserId, String name, String phoneNumber) {}
    public record InvestmentUserResponse(Long investmentUserId, Long pocoUserId, String name, String phoneNumber, String status) {}
    public record AccountConnectionRequest(Long investmentUserId, String brokerCode, String finAccountNo) {}
    public record AccountConnectionResponse(Long investmentAccountConnectionId, Long investmentUserId, String brokerCode, String connectionStatus, String connectedAt) {}
    public record OrderRequest(Long investmentAccountId, Long etfProductId, String orderType, Long quantity) {}
    public record OrderResponse(Long orderId, Long investmentAccountId, Long etfProductId, String ticker, String orderType, java.math.BigDecimal price, Long quantity, java.math.BigDecimal totalAmount, String status, String orderedAt) {}
    public record ProductResponse(Long etfProductId, String ticker, String productName, String market, String assetClass, java.math.BigDecimal currentPrice, java.math.BigDecimal priceChangeRate, java.math.BigDecimal rsi14, java.math.BigDecimal ma5, java.math.BigDecimal ma20, java.math.BigDecimal ma60, java.math.BigDecimal ma120) {}
    public record ProductPriceHistoryResponse(String ticker, List<PricePoint> history) {}
    public record PricePoint(String recordedAt, java.math.BigDecimal price, java.math.BigDecimal changeAmount, java.math.BigDecimal changeRate) {}
    public record HoldingResponse(Long holdingId, Long etfProductId, String ticker, Long quantity, java.math.BigDecimal averagePrice) {}
    public record InvestmentAccountResponse(Long investmentAccountId, Long investmentUserId, String accountNo, String status, java.math.BigDecimal cashBalance) {}
}
