package com.along.library.service;

import com.along.library.dto.request.support.ChatMessageRequest;
import com.along.library.entity.account.Account;
import com.along.library.entity.support.Support;
import com.along.library.entity.SupportMessage;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.SupportMessageRepository;
import com.along.library.repository.SupportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SupportMessageService {

    private final SupportMessageRepository messageRepository;
    private final SupportRepository supportRepository;
    private final AccountRepository accountRepository;
    private final FileStorageService fileStorageService;

    @Transactional
    public SupportMessage saveMessage(String ticketCode, ChatMessageRequest request, String username) {
        Support support = supportRepository.findByTicketCode(ticketCode)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPORT_NOT_FOUND));

        Account sender = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        // Xử lý ảnh base64 nếu có
        String finalImageUrl = request.getImageUrl();
        if (request.getBase64Image() != null && !request.getBase64Image().isEmpty()) {
            finalImageUrl = fileStorageService.saveBase64Image(
                    request.getBase64Image(),
                    "support/" + ticketCode
            );
        }

        // Tạo message
        SupportMessage message = SupportMessage.builder()
                .support(support)
                .sender(sender)
                .messageText(request.getMessageText())
                .messageType(request.getMessageType())
                .imageUrl(finalImageUrl)
                .isRead(false)
                .build();

        SupportMessage saved = messageRepository.save(message);

        // Cập nhật thông tin support
        support.setLastMessageAt(LocalDateTime.now());

        // Tăng unread count cho người nhận
        boolean senderIsReader = sender.getAccountId().equals(support.getAccount().getAccountId());
        if (senderIsReader) {
            support.setUnreadCountLibrarian(support.getUnreadCountLibrarian() + 1);
        } else {
            support.setUnreadCountReader(support.getUnreadCountReader() + 1);
        }

        supportRepository.save(support);

        return saved;
    }

    public Page<SupportMessage> getMessagesByTicket(String ticketCode, Pageable pageable) {
        Support support = supportRepository.findByTicketCode(ticketCode)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPORT_NOT_FOUND));

        return messageRepository.findBySupport_SupportIdOrderByCreatedAtAsc(
                support.getSupportId(),
                pageable
        );
    }

    public List<SupportMessage> getAllMessagesByTicket(String ticketCode) {
        Support support = supportRepository.findByTicketCode(ticketCode)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPORT_NOT_FOUND));

        return messageRepository.findBySupport_SupportIdAndIsDeletedFalseOrderByCreatedAtAsc(
                support.getSupportId()
        );
    }

    @Transactional
    public void markMessagesAsRead(String ticketCode, String username) {
        Support support = supportRepository.findByTicketCode(ticketCode)
                .orElseThrow(() -> new AppException(ErrorCode.SUPPORT_NOT_FOUND));

        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        List<SupportMessage> unreadMessages = messageRepository
                .findBySupport_SupportIdAndIsReadFalseAndSender_AccountIdNot(
                        support.getSupportId(),
                        account.getAccountId()
                );

        unreadMessages.forEach(msg -> msg.setIsRead(true));
        messageRepository.saveAll(unreadMessages);

        // Reset unread count
        boolean isReader = account.getAccountId().equals(support.getAccount().getAccountId());
        if (isReader) {
            support.setUnreadCountReader(0);
        } else {
            support.setUnreadCountLibrarian(0);
        }
        supportRepository.save(support);
    }
}