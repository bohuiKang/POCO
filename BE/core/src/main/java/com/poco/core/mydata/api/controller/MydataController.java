package com.poco.core.mydata.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.mydata.api.request.ConnectMyDataRequest;
import com.poco.core.mydata.api.response.FinancialInstitutionResponse;
import com.poco.core.mydata.api.response.MyDataConnectionResponse;
import com.poco.core.mydata.application.service.MyDataService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "마이데이터", description = "마이데이터 연동 및 금융사 정보 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class MyDataController {

    private final MyDataService myDataService;

    @Operation(summary = "금융사 목록 조회", description = "연동 가능한 은행, 카드사 등 금융사 목록을 조회합니다.")
    @GetMapping("/financial-institutions")
    public BaseResponse<List<FinancialInstitutionResponse>> getFinancialInstitutions() {
        return BaseResponse.ok(myDataService.getFinancialInstitutions());
    }

    @Operation(summary = "마이데이터 연동", description = "선택한 금융사들을 마이데이터로 연동합니다.", 
               security = @SecurityRequirement(name = "bearerAuth"))
    @PostMapping("/mydata-connections")
    public BaseResponse<MyDataConnectionResponse> connectMyData(
            @Parameter(hidden = true) @LoginUser Long userId,
            @Valid @RequestBody ConnectMyDataRequest request) {
        return BaseResponse.ok(myDataService.connectMyData(userId, request));
    }

    @Operation(summary = "사용자 마이데이터 연동 정보 조회", description = "현재 사용자의 마이데이터 연동 상태를 조회합니다.", 
               security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/users/mydata-connections")
    public BaseResponse<MyDataConnectionResponse> getMyDataConnection(
            @Parameter(hidden = true) @LoginUser Long userId) {
        return BaseResponse.ok(myDataService.getMyDataConnection(userId));
    }

    @Operation(summary = "마이데이터 연동 식별자로 조회", description = "특정 연동 ID로 연동 상태를 조회합니다.", 
               security = @SecurityRequirement(name = "bearerAuth"))
    @GetMapping("/mydata-connections/{connectionId}")
    public BaseResponse<MyDataConnectionResponse> getMyDataConnectionById(
            @Parameter(hidden = true) @LoginUser Long userId,
            @PathVariable Long connectionId) {
        return BaseResponse.ok(myDataService.getMyDataConnectionById(userId, connectionId));
    }

    @Operation(summary = "마이데이터 연동 해제", description = "활성화된 마이데이터 연동을 해제합니다.", 
               security = @SecurityRequirement(name = "bearerAuth"))
    @DeleteMapping("/mydata-connections/{connectionId}")
    public BaseResponse<Void> disconnectMyData(
            @Parameter(hidden = true) @LoginUser Long userId,
            @PathVariable Long connectionId) {
        myDataService.disconnectMyData(userId, connectionId);
        return BaseResponse.ok();
    }
}
