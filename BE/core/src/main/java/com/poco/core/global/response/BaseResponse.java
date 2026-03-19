package com.poco.core.global.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor(force = true)
public class BaseResponse<T> {
    private final T data;

    public static <T> BaseResponse<T> ok(T data) {
        return new BaseResponse<T>(data);
    }

    public static BaseResponse<Void> ok() {
        return new BaseResponse<>(null);
    }
}
