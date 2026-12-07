package com.along.library.dto.response;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class NotificationDetailResponse {
    private Integer notificationId;
    private String title;
    private String content;
    private LocalDateTime createdAt;

    private List<UserReadStatus> recipients;

    @Data
    public static class UserReadStatus {
        private Integer accountId;
        private String fullName;
        private Boolean isRead;
        private LocalDateTime readAt;
    }
}
