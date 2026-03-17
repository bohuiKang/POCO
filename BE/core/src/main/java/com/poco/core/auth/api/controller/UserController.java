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
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BaseResponse<UserResponse> createUser(@Valid @RequestBody CreateUserRequest request) {
        return BaseResponse.ok(userService.createUser(request));
    }

    @GetMapping("/{userId}")
    public BaseResponse<UserBasicInfoResponse> getUserBasicInfo(
            @PathVariable Long userId,
            @LoginUser Long loginUserId) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return BaseResponse.ok(userService.getUserBasicInfo(userId));
    }

    @PatchMapping("/{userId}")
    public BaseResponse<UpdateUserResponse> updateUser(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @RequestBody UpdateUserRequest request) {

        if (!userId.equals(loginUserId)) {
            throw new CustomException(ErrorCode.FORBIDDEN);
        }
        return BaseResponse.ok(userService.updateUser(userId, request));
    }
}
