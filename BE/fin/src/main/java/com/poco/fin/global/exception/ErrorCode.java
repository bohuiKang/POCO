package com.poco.fin.global.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {

    // 공통
    VALIDATION_ERROR(HttpStatus.BAD_REQUEST, "요청 값 형식이 올바르지 않습니다."),
    FORBIDDEN(HttpStatus.FORBIDDEN, "호출 권한이 없습니다."),

    // 금융 회원
    BANK_USER_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 금융 회원입니다."),
    DUPLICATE_PHONE_NUMBER(HttpStatus.CONFLICT, "이미 존재하는 휴대폰번호입니다."),

    // 계좌
    ACCOUNT_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 계좌입니다."),
    INVALID_ACCOUNT_TYPE(HttpStatus.UNPROCESSABLE_ENTITY, "1원 인증은 원화 수시입출금 계좌에서만 가능합니다."),
    INSUFFICIENT_BALANCE(HttpStatus.UNPROCESSABLE_ENTITY, "계좌 잔액이 부족합니다."),
    INVALID_TRANSFER_LIMIT(HttpStatus.UNPROCESSABLE_ENTITY, "이체 한도를 초과했습니다."),
    INVALID_CURRENCY(HttpStatus.UNPROCESSABLE_ENTITY, "같은 통화 계좌끼리만 이체할 수 있습니다."),
    INVALID_DATE_RANGE(HttpStatus.BAD_REQUEST, "조회 기간이 올바르지 않습니다."),

    // 1원 인증
    ACCOUNT_AUTH_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 1원 인증 요청입니다."),
    ACCOUNT_AUTH_EXPIRED(HttpStatus.GONE, "1원 인증 유효 시간이 만료되었습니다."),
    INVALID_AUTH_TEXT(HttpStatus.UNPROCESSABLE_ENTITY, "기업 식별 문구가 일치하지 않습니다."),
    INVALID_AUTH_CODE(HttpStatus.UNPROCESSABLE_ENTITY, "인증코드가 일치하지 않습니다."),

    // 카드
    CARD_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 카드입니다."),
    CARD_PRODUCT_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 카드 상품입니다."),

    // 가맹점
    MERCHANT_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 가맹점입니다."),

    // 결제
    INVALID_PAYMENT_AMOUNT(HttpStatus.UNPROCESSABLE_ENTITY, "결제 금액이 올바르지 않습니다."),
    CARD_PAYMENT_NOT_FOUND(HttpStatus.NOT_FOUND, "존재하지 않는 카드 결제입니다."),
    ALREADY_CANCELLED(HttpStatus.CONFLICT, "이미 취소된 결제입니다."),
    BILLING_COMPLETED(HttpStatus.UNPROCESSABLE_ENTITY, "청구 완료된 거래는 취소할 수 없습니다.");

    private final HttpStatus httpStatus;
    private final String message;
}
