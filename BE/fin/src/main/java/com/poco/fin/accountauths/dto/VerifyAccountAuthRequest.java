package com.poco.fin.accountauths.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VerifyAccountAuthRequest(
        @NotNull Long accountAuthId,
        @NotBlank String authText,
        @NotBlank String authCode
) {}
