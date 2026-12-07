package com.along.library.service.impl;

import com.along.library.dto.request.NotificationSendRequest;
import com.along.library.dto.response.NotificationDetailResponse;
import com.along.library.dto.response.NotificationResponse;
import com.along.library.dto.response.NotificationMyResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.notification.Notification;
import com.along.library.entity.notification.NotificationRecipient;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.NotificationMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.NotificationRecipientRepository;
import com.along.library.repository.NotificationRepository;
import com.along.library.service.NotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationServiceImpl implements NotificationService {

    private final AccountRepository accountRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationRecipientRepository recipientRepository;
    private final NotificationMapper notificationMapper;
    private final SimpMessagingTemplate messagingTemplate;

    @Override
    @Transactional
    public NotificationResponse sendNotification(Integer senderId, NotificationSendRequest request) {

        // Lấy thông tin người gửi
        Account sender = accountRepository.findById(senderId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        // Tạo thông báo
        Notification notification = Notification.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .targetGroup(request.getTargetGroup())
                .sender(sender)
                .build();

        notificationRepository.save(notification);

        // Danh sách người nhận
        List<Account> recipients = new ArrayList<>();

        switch (request.getTargetGroup()) {
            case "all" ->
                    recipients = accountRepository.findAll()
                            .stream()
                            .filter(acc -> !acc.getRole().getRoleName().equalsIgnoreCase("admin"))
                            .toList();


            case "reader" ->
                    recipients = accountRepository.findByRoleRoleId(3); // reader

            case "librarian" ->
                    recipients = accountRepository.findByRoleRoleId(2); // librarian

            case "custom" ->
                    recipients = accountRepository.findAllById(request.getCustomAccountIds());
        }

        // Lưu thông báo cho từng user + gửi realtime
        for (Account acc : recipients) {
            NotificationRecipient r = NotificationRecipient.builder()
                    .notification(notification)
                    .account(acc)
                    .isRead(false)
                    .build();

            recipientRepository.save(r);

            // 🔥 GỬI REALTIME CHO TỪNG NGƯỜI DÙNG
            messagingTemplate.convertAndSend(
                    "/topic/notifications/" + acc.getAccountId(),
                    java.util.Map.of(
                            "type", "NEW_NOTIFICATION",
                            "title", notification.getTitle(),
                            "content", notification.getContent()
                    )
            );

        }

        return notificationMapper.toResponse(notification);
    }

    // ================================================
    // ADMIN XEM LỊCH SỬ GỬI
    // ================================================
    @Override
    public List<NotificationResponse> getHistory() {
        return notificationRepository.findAll()
                .stream()
                .map(notificationMapper::toResponse)
                .toList();
    }

    // ================================================
    // ADMIN XEM CHI TIẾT (AI ĐÃ ĐỌC / CHƯA ĐỌC)
    // ================================================
    @Override
    public NotificationDetailResponse getDetail(Integer id) {
        Notification noti = notificationRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.NOTIFICATION_NOT_FOUND));

        NotificationDetailResponse detail = new NotificationDetailResponse();
        detail.setNotificationId(noti.getNotificationId());
        detail.setTitle(noti.getTitle());
        detail.setContent(noti.getContent());
        detail.setCreatedAt(noti.getCreatedAt());

        List<NotificationRecipient> recipients =
                recipientRepository.findByNotificationNotificationId(id)
                        .stream()
                        .filter(r -> !r.getAccount().getRole().getRoleName().equalsIgnoreCase("admin"))
                        .toList();

        List<NotificationDetailResponse.UserReadStatus> list = new ArrayList<>();

        for (NotificationRecipient r : recipients) {
            NotificationDetailResponse.UserReadStatus u = new NotificationDetailResponse.UserReadStatus();
            u.setAccountId(r.getAccount().getAccountId());
            u.setFullName(r.getAccount().getFullName());
            u.setIsRead(r.getIsRead());
            u.setReadAt(r.getReadAt());
            list.add(u);
        }

        detail.setRecipients(list);
        return detail;
    }

    // ================================================
    // READER / LIBRARIAN XEM THÔNG BÁO CỦA MÌNH
    // ================================================
    @Override
    public List<NotificationMyResponse> getMyNotifications(Integer accountId) {
        return recipientRepository.findByAccountAccountIdOrderByCreatedAtDesc(accountId)
                .stream()
                .map(r -> {
                    NotificationMyResponse dto = new NotificationMyResponse();
                    dto.setRecipientId(r.getRecipientId());
                    dto.setNotificationId(r.getNotification().getNotificationId());
                    dto.setTitle(r.getNotification().getTitle());
                    dto.setContent(r.getNotification().getContent());
                    dto.setCreatedAt(r.getNotification().getCreatedAt());
                    dto.setIsRead(r.getIsRead());
                    return dto;
                }).toList();
    }



    // ================================================
    // ĐÁNH DẤU ĐÃ ĐỌC
    // ================================================
    @Override
    public void markAsRead(Integer recipientId, Integer accountId) {
        NotificationRecipient r = recipientRepository.findById(recipientId)
                .orElseThrow(() -> new AppException(ErrorCode.NOTIFICATION_NOT_FOUND));

        // Không phải thông báo của user này → 403
        if (!r.getAccount().getAccountId().equals(accountId)) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        r.setIsRead(true);
        r.setReadAt(LocalDateTime.now());
        recipientRepository.save(r);
    }
}
