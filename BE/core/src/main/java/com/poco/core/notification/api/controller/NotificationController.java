package com.poco.core.notification.api.controller;

import com.poco.core.global.response.BaseResponse;
import com.poco.core.global.response.PaginationResponse;
import com.poco.core.global.security.LoginUser;
import com.poco.core.notification.api.response.NotificationResponse;
import com.poco.core.notification.application.service.NotificationService;
import com.poco.core.notification.domain.model.Notification;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;
import org.springframework.security.access.prepost.PreAuthorize;

@Tag(name = "Notification", description = "알림 API")
@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PreAuthorize("#userId == authentication.principal")
    @Operation(summary = "알림 목록 조회", description = "사용자의 전체 알림 목록을 최신순으로 조회합니다.")
    @GetMapping("/users/{userId}/notifications")
    public BaseResponse<PaginationResponse<NotificationResponse>> getNotifications(
            @PathVariable Long userId,
            @LoginUser Long loginUserId,
            @RequestParam(required = false) Boolean read,
            Pageable pageable) {
        
        PaginationResponse<Notification> notifications = notificationService.getNotifications(userId, read, pageable);
        
        PaginationResponse<NotificationResponse> response = PaginationResponse.<NotificationResponse>of(
                notifications.getItems().stream()
                        .map(n -> NotificationResponse.builder()
                                .notificationId(n.getNotificationId())
                                .title(n.getTitle())
                                .read(n.isRead())
                                .createdAt(n.getCreatedAt())
                                .build())
                        .collect(Collectors.toList()),
                notifications.getPage(),
                notifications.getSize(),
                notifications.getTotalElements(),
                notifications.getTotalPages()
        );

        return BaseResponse.ok(response);
    }

    @Operation(summary = "알림 읽음 처리", description = "특정 알림을 읽음 상태로 변경합니다.")
    @PatchMapping("/notifications/{notificationId}")
    public BaseResponse<Void> markAsRead(
            @LoginUser Long userId,
            @PathVariable Long notificationId) {
        notificationService.markAsRead(notificationId);
        return BaseResponse.ok();
    }
}
