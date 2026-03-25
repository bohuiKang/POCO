package com.poco.core.invest.domain.model;

public class InvestmentOrder {

    public enum OrderType {
        BUY, SELL
    }

    public enum OrderStatus {
        PENDING, COMPLETED, FILLED, CANCELLED, FAILED
    }
}
