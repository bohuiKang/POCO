package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.CreateUserRequest;
import com.poco.core.auth.api.request.UpdateUserRequest;
import com.poco.core.auth.api.response.UpdateUserResponse;
import com.poco.core.auth.api.response.UserBasicInfoResponse;
import com.poco.core.auth.api.response.UserResponse;
import com.poco.core.auth.application.service.UserService;
import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.LoginUser;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import org.springframework.http.ResponseCookie;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "User", description = "사용자 관리 API")
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @Operation(summary = "✨ 회원 생성 (가입 완료)")
    @PostMapping
    public ResponseEntity<BaseResponse<UserResponse>> createUser(@Valid @RequestBody CreateUserRequest request) {
        UserResponse response = userService.createUser(request);
        
        ResponseCookie refreshTokenCookie = ResponseCookie.from("refreshToken", response.getRefreshToken())
                .httpOnly(true)
                .secure(true) // HTTPS 환경 권장
                .path("/")
                .maxAge(java.time.Duration.ofDays(14))
                .sameSite("Strict")
                .build();
        
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(response.getUserId())
                .toUri();
        
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(org.springframework.http.HttpHeaders.SET_COOKIE, refreshTokenCookie.toString())
                .location(location)
                .body(BaseResponse.ok(response));
    }

    @PreAuthorize("#userId == authentication.principal")
    @GetMapping("/{userId}")
    public BaseResponse<UserBasicInfoResponse> getUserBasicInfo(
            @PathVariable Long userId,
            @Parameter(hidden = true) @LoginUser Long loginUserId) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return BaseResponse.ok(userService.getUserBasicInfo(userId));
    }

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "✨ 사용자 온보딩/급여 정보 업데이트")
    @PatchMapping("/{userId}")
    public BaseResponse<UpdateUserResponse> updateUser(
            @PathVariable Long userId,
            @Parameter(hidden = true) @LoginUser Long loginUserId,
            @RequestBody UpdateUserRequest request) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return BaseResponse.ok(userService.updateUser(userId, request));
    }
}
