package com.along.library.dto.response;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NotificationMyResponse {
    private Integer recipientId;          // cần cho mark-as-read
    private Integer notificationId;
    private String title;
    private String content;
    private LocalDateTime createdAt;
    private Boolean isRead;
}
