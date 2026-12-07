package com.along.library.controller;

import com.along.library.dto.request.NotificationSendRequest;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.NotificationDetailResponse;
import com.along.library.dto.response.NotificationResponse;
import com.along.library.dto.response.NotificationMyResponse;
import com.along.library.entity.account.Account;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.AccountRepository;
import com.along.library.service.NotificationService;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final AccountRepository accountRepository;

    @PostMapping("/send")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<NotificationResponse> send(
            @RequestBody NotificationSendRequest request,
            Principal principal) {

        // principal.getName() = username
        String username = principal.getName();

        // Lấy accountId đúng
        Account acc = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Integer senderId = acc.getAccountId();

        return ApiResponse.<NotificationResponse>builder()
                .result(notificationService.sendNotification(senderId, request))
                .message("Gửi thông báo thành công")
                .build();
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<NotificationResponse>> history() {
        return ApiResponse.<List<NotificationResponse>>builder()
                .result(notificationService.getHistory())
                .build();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<NotificationDetailResponse> detail(@PathVariable Integer id) {
        return ApiResponse.<NotificationDetailResponse>builder()
                .result(notificationService.getDetail(id))
                .build();
    }

    @GetMapping("/my")
    public ApiResponse<List<NotificationMyResponse>> myNotifications(Principal principal) {
        String username = principal.getName();

        Integer id = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED))
                .getAccountId();

        return ApiResponse.<List<NotificationMyResponse>>builder()
                .result(notificationService.getMyNotifications(id))
                .build();
    }

    @PutMapping("/read/{recipientId}")
    public ApiResponse<String> markRead(
            @PathVariable Integer recipientId,
            Principal principal) {

        String username = principal.getName();

        Integer id = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED))
                .getAccountId();

        notificationService.markAsRead(recipientId, id);

        return ApiResponse.<String>builder()
                .message("Đã đánh dấu là đã đọc")
                .build();
    }
}
