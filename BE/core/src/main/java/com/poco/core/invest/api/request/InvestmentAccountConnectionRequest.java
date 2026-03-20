package com.poco.core.invest.api.request;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvestmentAccountConnectionRequest {
    @NotBlank(message = "증권사 코드는 필수 입력값입니다.")
    private String brokerCode; // e.g., "SANDBOX"
    
    @NotBlank(message = "계좌 별칭은 필수 입력값입니다.")
    private String accountAlias;
    
    @NotBlank(message = "단기 검증 토큰은 필수 입력값입니다.")
    private String verificationToken;
}
