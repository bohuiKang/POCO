package com.poco.core.auth.api.response;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class UpdateUserResponse {
    private Long userId;
    private String name;
    private Long salaryAmount;
    private Integer salaryDay;
    private LocalDateTime updatedAt;
}
