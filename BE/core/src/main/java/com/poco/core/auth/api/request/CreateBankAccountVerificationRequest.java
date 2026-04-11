package com.poco.core.auth.api.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateBankAccountVerificationRequest {

    @NotNull(message = "본인 확인 식별자는 필수입니다.")
    private Long identityVerificationId;

    @NotBlank(message = "은행 코드는 필수입니다.")
    @Size(max = 20)
    private String bankCode;

    @NotBlank(message = "계좌번호는 필수입니다.")
    @Size(max = 50)
    private String accountNo;

    @NotBlank(message = "예금주명은 필수입니다.")
    @Size(max = 100)
    private String accountHolderName;
}
