package com.poco.core.notification.application.service;

import com.poco.core.global.exception.CustomException;
import com.poco.core.global.exception.ErrorCode;
import com.poco.core.notification.domain.model.Notification;
import com.poco.core.notification.domain.repository.NotificationRepository;
import com.poco.core.global.response.PaginationResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public PaginationResponse<Notification> getNotifications(Long userId, Boolean read, Pageable pageable) {
        if (read != null) {
            return PaginationResponse.from(notificationRepository.findAllByUserIdAndIsReadOrderByCreatedAtDesc(userId, read, pageable));
        }
        return PaginationResponse.from(notificationRepository.findAllByUserIdOrderByCreatedAtDesc(userId, pageable));
    }

    public List<Notification> getRecentNotifications(Long userId) {
        return notificationRepository.findTop5ByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new CustomException(ErrorCode.DATA_NOT_FOUND));
        notification.markAsRead();
    }
}
