package com.poco.core.global.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    // 공통 에러 (H 대역)
    INVALID_INPUT_VALUE(HttpStatus.BAD_REQUEST, "H1001", "입력값이 올바르지 않습니다."),
    METHOD_NOT_ALLOWED(HttpStatus.METHOD_NOT_ALLOWED, "H1002", "지원하지 않는 HTTP 메서드입니다."),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "G1000", "서버 내부 오류가 발생했습니다."),
    EXTERNAL_SERVER_ERROR(HttpStatus.SERVICE_UNAVAILABLE, "G1001", "외부 서버와의 통신에 실패했습니다."),

    // 인증/인가 에러 (E 대역)
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "E1001", "인증 정보가 없거나 유효하지 않습니다."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "E1002", "요청한 리소스에 대한 권한이 없습니다."),
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "E1003", "사용자를 찾을 수 없습니다."),
    NEW_BROWSER_AUTH_REQUIRED(HttpStatus.FORBIDDEN, "E1004", "신규 브라우저에서의 로그인을 위해 추가 본인 인증이 필요합니다."),
    AUTH_CODE_SEND_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "E1005", "인증번호 발송에 실패했습니다."),
    
    // 데이터 에러 (D 대역)
    DATA_NOT_FOUND(HttpStatus.NOT_FOUND, "D1001", "요청한 데이터를 찾을 수 없습니다."),
    
    // 카테고리 에러 (C 대역)
    CATEGORY_NOT_FOUND(HttpStatus.NOT_FOUND, "C1001", "카테고리를 찾을 수 없습니다.");

    private final HttpStatus status;
    private final String code;
    private final String message;
}
