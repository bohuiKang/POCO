package com.poco.core.invest.domain.model;

import lombok.Getter;

public class InvestmentOrder {

    public enum OrderType {
        BUY, SELL
    }

    public enum OrderStatus {
        PENDING, COMPLETED, CANCELLED, FAILED
    }
}
