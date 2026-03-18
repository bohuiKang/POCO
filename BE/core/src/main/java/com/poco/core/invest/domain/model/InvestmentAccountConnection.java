package com.poco.core.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "invest_account_connections")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class InvestmentAccountConnection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, length = 50)
    private String institutionCode; // 증권사 코드

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private ConnectionStatus connectionStatus;

    private LocalDateTime connectedAt;
    private LocalDateTime expiredAt;

    public enum ConnectionStatus {
        CONNECTED, DISCONNECTED, REVOKED
    }

    public void disconnect() {
        this.connectionStatus = ConnectionStatus.DISCONNECTED;
    }
}
