package com.poco.fin.global.exception;

import lombok.Getter;

@Getter
public class FinException extends RuntimeException {

    private final ErrorCode errorCode;

    public FinException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }
}
