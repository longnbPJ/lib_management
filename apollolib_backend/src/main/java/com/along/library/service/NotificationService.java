package com.along.library.service;

import com.along.library.dto.request.NotificationSendRequest;
import com.along.library.dto.response.NotificationDetailResponse;
import com.along.library.dto.response.NotificationResponse;
import com.along.library.dto.response.NotificationMyResponse;

import java.util.List;

public interface NotificationService {

    NotificationResponse sendNotification(Integer senderId, NotificationSendRequest request);

    List<NotificationResponse> getHistory();

    NotificationDetailResponse getDetail(Integer id);

    List<NotificationMyResponse> getMyNotifications(Integer accountId);

    void markAsRead(Integer recipientId, Integer accountId);
}
