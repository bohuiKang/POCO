package com.poco.core.notification.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.notification.application.service.NotificationService;
import com.poco.core.notification.domain.model.Notification;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Notification", description = "알림 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @Operation(summary = "알림 목록 조회", description = "사용자의 전체 알림 목록을 최신순으로 조회합니다.")
    @GetMapping("/users/{userId}/notifications")
    public BaseResponse<List<Notification>> getNotifications(@PathVariable Long userId) {
        return BaseResponse.ok(notificationService.getNotifications(userId));
    }

    @Operation(summary = "알림 읽음 처리", description = "특정 알림을 읽음 상태로 변경합니다.")
    @PatchMapping("/notifications/{notificationId}")
    public BaseResponse<Void> markAsRead(@PathVariable Long notificationId) {
        notificationService.markAsRead(notificationId);
        return BaseResponse.ok();
    }
}
