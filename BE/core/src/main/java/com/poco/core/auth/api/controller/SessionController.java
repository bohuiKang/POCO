package com.poco.core.auth.api.controller;

import com.poco.core.auth.api.request.CreateSessionRequest;
import com.poco.core.auth.api.response.SessionResponse;
import com.poco.core.auth.api.response.SessionStatusResponse;
import com.poco.core.auth.application.service.SessionService;
import com.poco.core.global.response.BaseResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final SessionService sessionService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BaseResponse<SessionResponse> createSession(@Valid @RequestBody CreateSessionRequest request) {
        return BaseResponse.ok(sessionService.createSession(request));
    }

    @GetMapping("/{sessionId}")
    public BaseResponse<SessionStatusResponse> getSession(@PathVariable String sessionId) {
        return BaseResponse.ok(sessionService.getSession(sessionId));
    }

    @DeleteMapping("/{sessionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSession(@PathVariable String sessionId) {
        sessionService.deleteSession(sessionId);
    }
}
