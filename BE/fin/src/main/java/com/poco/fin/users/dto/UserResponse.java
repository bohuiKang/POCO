package com.poco.fin.users.dto;

import com.poco.fin.users.domain.BankUser;

import java.time.OffsetDateTime;

public record UserResponse(
        Long userId,
        String name,
        String phoneNumber,
        String status,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt
) {
    public static UserResponse from(BankUser user) {
        return new UserResponse(
                user.getUserId(),
                user.getName(),
                user.getPhoneNumber(),
                user.getStatus(),
                user.getCreatedAt(),
                user.getUpdatedAt()
        );
    }
}
