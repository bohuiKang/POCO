package com.poco.core.auth.api.request;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class UpdateUserRequest {
    private String name;
    private Long salaryAmount;
    private Integer salaryDay;
}
