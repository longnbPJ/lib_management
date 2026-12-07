package com.along.library.controller;

import com.along.library.dto.request.support.ChatMessageRequest;
import com.along.library.entity.SupportMessage;
import com.along.library.service.SupportMessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.Map;

@Controller
@RequiredArgsConstructor
public class SupportChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final SupportMessageService messageService;

    @MessageMapping("/support/{ticketCode}/send")
    public void sendMessage(
            @DestinationVariable String ticketCode,
            @Payload ChatMessageRequest message,
            Principal principal) {

        // Save message to DB
        SupportMessage saved = messageService.saveMessage(
                ticketCode,
                message,
                principal.getName()
        );

        // Broadcast to all users in this support room
        messagingTemplate.convertAndSend(
                "/topic/support/" + ticketCode,
                Map.of(
                        "messageId", saved.getMessageId(),
                        "senderUsername", saved.getSender().getUserName(),
                        "senderFullName", saved.getSender().getFullName(),
                        "messageText", saved.getMessageText() != null ? saved.getMessageText() : "",
                        "messageType", saved.getMessageType().toString(),
                        "imageUrl", saved.getImageUrl() != null ? saved.getImageUrl() : "",
                        "createdAt", saved.getCreatedAt().toString()
                )
        );

        // Send notification to the other party
        if (saved.getSupport().getAssignedTo() != null &&
                !saved.getSender().getAccountId().equals(saved.getSupport().getAssignedTo().getAccountId())) {
            messagingTemplate.convertAndSendToUser(
                    saved.getSupport().getAssignedTo().getUserName(),
                    "/queue/notifications",
                    Map.of(
                            "type", "NEW_MESSAGE",
                            "ticketCode", ticketCode,
                            "message", "New message in " + ticketCode
                    )
            );
        }
    }

    @MessageMapping("/support/{ticketCode}/typing")
    public void userTyping(
            @DestinationVariable String ticketCode,
            @Payload Map<String, Boolean> payload,
            Principal principal) {

        messagingTemplate.convertAndSend(
                "/topic/support/" + ticketCode + "/typing",
                Map.of(
                        "username", principal.getName(),
                        "typing", payload.getOrDefault("typing", true)
                )
        );
    }

    @MessageMapping("/support/{ticketCode}/read")
    public void markAsRead(
            @DestinationVariable String ticketCode,
            Principal principal) {

        messageService.markMessagesAsRead(ticketCode, principal.getName());

        // Notify other party that messages have been read
        messagingTemplate.convertAndSend(
                "/topic/support/" + ticketCode + "/read",
                Map.of("username", principal.getName())
        );
    }
}