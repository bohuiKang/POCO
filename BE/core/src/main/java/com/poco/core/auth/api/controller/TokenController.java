package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.TokenRequest;
import com.poco.core.auth.api.response.TokenResponse;
import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.security.JwtTokenProvider;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "테스트 토큰", description = "Swagger 에서 바로 JWT 토큰을 발급받는 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class TokenController {

    private final JwtTokenProvider jwtTokenProvider;

    /**
     * 테스트용 토큰 발급 엔드포인트
     *
     * POST /api/v1/token
     * {
     *   "userId": 9999
     * }
     *
     * @return accessToken 과 refreshToken 을 포함한 응답
     */
    @Operation(summary = "테스트용 JWT 토큰 발급",
               description = "Swagger 로 직접 호출해 테스트용 Access / Refresh 토큰을 발급합니다.")
    @PostMapping("/token")
    public ResponseEntity<BaseResponse<TokenResponse>> generateToken(
            @Valid @RequestBody TokenRequest request) {
        String accessToken = jwtTokenProvider.createLevel2AccessToken(request.getUserId());
        String refreshToken = jwtTokenProvider.createRefreshToken(request.getUserId());
        TokenResponse response = new TokenResponse(accessToken, refreshToken);
        return ResponseEntity.status(HttpStatus.OK).body(BaseResponse.ok(response));
    }
}
