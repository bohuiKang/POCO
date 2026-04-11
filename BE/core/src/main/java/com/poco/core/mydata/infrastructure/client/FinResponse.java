package com.poco.core.mydata.infrastructure.client;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record FinResponse<T>(
        int status,
        String message,
        T data
) {
}
