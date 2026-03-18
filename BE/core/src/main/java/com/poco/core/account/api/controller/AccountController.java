package com.poco.core.account.api.controller;

import com.poco.core.account.api.response.AccountResponse;
import com.poco.core.account.application.service.AccountService;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Account", description = "금융 계좌 조회 API")
@RestController
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @Operation(summary = "내 계좌 목록 조회", description = "마이데이터로 연동된 본인의 전체 계좌 목록을 조회합니다.")
    @GetMapping
    public BaseResponse<List<AccountResponse>> getAccounts(@LoginUser Long userId) {
        return BaseResponse.ok(accountService.getAccounts(userId));
    }
}
