package com.poco.fin.users.controller;

import com.poco.fin.global.response.ApiResponse;
import com.poco.fin.global.response.PageResponse;
import com.poco.fin.users.dto.CreateUserRequest;
import com.poco.fin.users.dto.UserResponse;
import com.poco.fin.users.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "User", description = "금융 시스템 사용자(회원) 관리 API")
@RequiredArgsConstructor
@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    @Operation(summary = "신규 사용자 등록", description = "이름과 전화번호를 입력받아 새로운 금융 사용자를 생성합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody CreateUserRequest request) {
        return ResponseEntity.status(201).body(ApiResponse.created(userService.createUser(request)));
    }

    @Operation(summary = "사용자 상세 조회", description = "사용자 ID를 통해 특정 회원의 정보를 조회합니다.")
    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<UserResponse>> getUser(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.ok(userService.getUser(userId)));
    }

    @Operation(summary = "사용자 목록 조회", description = "전체 금융 사용자 목록을 페이징하여 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<UserResponse>>> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(userService.listUsers(page, size)));
    }
}
