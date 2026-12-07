package com.along.library.dto.response.support;

import com.along.library.entity.support.SupportCategory;
import com.along.library.entity.support.SupportPriority;
import com.along.library.entity.support.SupportStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SupportResponse {

    Integer supportId;
    String ticketCode;
    Integer accountId;
    String accountFullName;
    String accountEmail;

    String subject;
    String message;
    String attachment;

    SupportPriority priority;
    SupportCategory category;
    SupportStatus status;

    Integer assignedToId;
    String assignedToName;

    Integer closedById;
    String closedByName;

    LocalDateTime createdAt;
    LocalDateTime updatedAt;
    LocalDateTime closedAt;

    Integer rating;
    String feedback;
}
