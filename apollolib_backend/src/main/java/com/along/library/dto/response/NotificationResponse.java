package com.along.library.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NotificationResponse {
    private Integer notificationId;
    private String title;
    private String content;
    private String targetGroup;
    private LocalDateTime createdAt;
}
