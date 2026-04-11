package com.poco.core.transfer.api.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

@Schema(description = "계좌 이체 요청 데이터")
public record TransferRequest(
        @Schema(description = "출금 계좌 번호", example = "001123456789")
        @NotBlank(message = "출금 계좌 번호는 필수입니다.")
        String fromAccountNo,

        @Schema(description = "입금 계좌 번호", example = "002987654321")
        @NotBlank(message = "입금 계좌 번호는 필수입니다.")
        String toAccountNo,

        @Schema(description = "이체 금액", example = "10000")
        @NotNull(message = "이체 금액은 필수입니다.")
        @Positive(message = "이체 금액은 0보다 커야 합니다.")
        BigDecimal amount,

        @Schema(description = "이체 메모 (적요)", example = "월세 납부")
        String memo,

        @Schema(description = "간편결제 인증용 비밀번호(PIN)", example = "123456")
        @NotBlank(message = "PIN 인증은 필수입니다.")
        String pin
) {}
