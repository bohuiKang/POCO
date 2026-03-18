package com.poco.core.mydata.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "mydata_connections", schema = "bank_integration")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@EntityListeners(AuditingEntityListener.class)
public class MyDataConnection {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long mydataConnectionId;

    @Column(nullable = false, unique = true)
    private Long bankUserId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MyDataConnectionStatus connectionStatus;

    @Column(nullable = false)
    private LocalDateTime connectedAt;

    private LocalDateTime revokedAt;

    private LocalDateTime lastSyncedAt;

    @CreatedDate
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public static MyDataConnection create(Long bankUserId) {
        return MyDataConnection.builder()
                .bankUserId(bankUserId)
                .connectionStatus(MyDataConnectionStatus.CONNECTED)
                .connectedAt(LocalDateTime.now())
                .build();
    }

    public void disconnect() {
        this.connectionStatus = MyDataConnectionStatus.DISCONNECTED;
        this.revokedAt = LocalDateTime.now();
    }

    public void reconnect() {
        this.connectionStatus = MyDataConnectionStatus.CONNECTED;
        this.connectedAt = LocalDateTime.now();
        this.revokedAt = null;
    }

    public void updateSyncTime() {
        this.lastSyncedAt = LocalDateTime.now();
    }
}