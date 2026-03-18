package com.poco.fin.cards.dto;

import jakarta.validation.constraints.NotNull;

public record CreateCardRequest(
        @NotNull Long userId,
        @NotNull Long linkedAccountId,
        @NotNull Long cardProductId
) {}
