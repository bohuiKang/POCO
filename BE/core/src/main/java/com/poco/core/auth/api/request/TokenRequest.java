package com.poco.core.auth.api.request;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

/**
 * Simple request DTO used by the test token generation endpoint.
 * Only a userId is required – in production you would use the
 * authenticated principal instead of passing the id directly.
 */
@Data
public class TokenRequest {
    @NotNull(message = "userId must be provided")
    private Long userId;
}
