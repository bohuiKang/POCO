package com.poco.core.notification.api.response;

import lombok.Builder;
import lombok.Getter;
import java.time.LocalDateTime;

@Getter
@Builder
public class NotificationResponse {
    private Long notificationId;
    private String title;
    private boolean read;
    private LocalDateTime createdAt;
}
