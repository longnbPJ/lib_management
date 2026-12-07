package com.along.library.mapper;

import com.along.library.dto.response.NotificationResponse;
import com.along.library.entity.notification.Notification;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface NotificationMapper {
    NotificationResponse toResponse(Notification notification);
}
