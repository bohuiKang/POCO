package com.poco.core.mydata.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.mydata.api.request.ConnectMyDataRequest;
import com.poco.core.mydata.api.request.PatchMyDataConnectionRequest;
import com.poco.core.mydata.api.response.FinancialInstitutionResponse;
import com.poco.core.mydata.api.response.MyDataConnectionResponse;
import com.poco.core.mydata.application.service.MyDataService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "마이데이터", description = "마이데이터 연동 및 금융사 정보 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class MyDataController {

    private final MyDataService myDataService;

    @Operation(summary = "금융사 목록 조회", description = "연동 가능한 은행, 카드사 등 금융사 목록을 조회합니다.")
    @GetMapping("/financial-institutions")
    public PaginationResponse<FinancialInstitutionResponse> getFinancialInstitutions(
            @RequestParam(required = false) String integrationType) {
        List<FinancialInstitutionResponse> items = myDataService.getFinancialInstitutions(integrationType);
        return PaginationResponse.<FinancialInstitutionResponse>builder()
                .items(items)
                .page(0)
                .size(items.size())
                .totalElements(items.size())
                .totalPages(1)
                .build();
    }

    @Operation(summary = "✨ 마이데이터 연동", description = "선택한 금융사들을 마이데이터로 연동합니다.")
    @PostMapping("/mydata-connections")
    public ResponseEntity<BaseResponse<MyDataConnectionResponse>> connectMyData(
            @Parameter(hidden = true) @LoginUser Long userId,
            @Valid @RequestBody ConnectMyDataRequest request) {
        
        MyDataConnectionResponse response = myDataService.connectMyData(userId, request);
        
        URI location = ServletUriComponentsBuilder.fromCurrentContextPath()
                .path("/api/v1/mydata-connections/{id}")
                .buildAndExpand(response.getMyDataConnectionId())
                .toUri();
        
        return ResponseEntity.status(HttpStatus.CREATED).location(location).body(BaseResponse.ok(response));
    }

    @Operation(summary = "사용자 마이데이터 연동 정보 조회", description = "현재 사용자의 마이데이터 연동 상태를 조회합니다.")
    @PreAuthorize("#userId == authentication.principal")
    @GetMapping("/users/{userId}/mydata-connections")
    public PaginationResponse<MyDataConnectionResponse> getUsersMyDataConnections(
            @PathVariable Long userId,
            @Parameter(hidden = true) @LoginUser Long loginUserId) {
        
        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        
        List<MyDataConnectionResponse> items = myDataService.getUsersMyDataConnections(userId);
        return PaginationResponse.<MyDataConnectionResponse>builder()
                .items(items)
                .page(0)
                .size(items.size())
                .totalElements(items.size())
                .totalPages(1)
                .build();
    }

    @Operation(summary = "마이데이터 연동 식별자로 조회", description = "특정 연동 ID로 연동 상태를 조회합니다.")
    @GetMapping("/mydata-connections/{myDataConnectionId}")
    public BaseResponse<MyDataConnectionResponse> getMyDataConnectionById(
            @Parameter(hidden = true) @LoginUser Long userId,
            @PathVariable Long myDataConnectionId) {
        return BaseResponse.ok(myDataService.getMyDataConnectionById(userId, myDataConnectionId));
    }

    @Operation(summary = "마이데이터 연동 정보 갱신", description = "특정 연동 ID의 정보를 갱신합니다.")
    @PatchMapping("/mydata-connections/{myDataConnectionId}")
    public BaseResponse<MyDataConnectionResponse> patchMyDataConnection(
            @Parameter(hidden = true) @LoginUser Long userId,
            @PathVariable Long myDataConnectionId,
            @Valid @RequestBody PatchMyDataConnectionRequest request) {
        return BaseResponse.ok(myDataService.patchMyDataConnection(userId, myDataConnectionId, request));
    }

    @Operation(summary = "마이데이터 연동 해제", description = "활성화된 마이데이터 연동을 해제합니다.")
    @DeleteMapping("/mydata-connections/{myDataConnectionId}")
    public BaseResponse<Void> disconnectMyData(
            @Parameter(hidden = true) @LoginUser Long userId,
            @PathVariable Long myDataConnectionId) {
        myDataService.disconnectMyData(userId, myDataConnectionId);
        return BaseResponse.ok();
    }

    @Operation(summary = "마이데이터 수동 동기화", description = "홈 진입 시 최신 거래 내역 및 계좌 정보를 동기화합니다.")
    @PostMapping("/users/{userId}/mydata-connections/sync")
    public BaseResponse<Void> syncMyData(
            @PathVariable Long userId,
            @Parameter(hidden = true) @LoginUser Long loginUserId) {
        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        myDataService.syncMyData(userId);
        return BaseResponse.ok();
    }
}
