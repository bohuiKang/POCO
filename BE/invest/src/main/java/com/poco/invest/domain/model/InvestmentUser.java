package com.poco.invest.domain.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users", schema = "invest")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class InvestmentUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long id;

    @Column(nullable = false, unique = true)
    private Long pocoUserId;

    @Column(nullable = false)
    private String name;

    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    private UserStatus status;

    public enum UserStatus {
        ACTIVE, INACTIVE
    }
}
