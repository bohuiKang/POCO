package com.poco.fin.accountauths.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record CreateAccountAuthRequest(
        @NotNull Long userId,
        @NotBlank String accountNo,
        @NotBlank String authText
) {}
