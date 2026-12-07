package com.along.library.dto.request.support;

import com.along.library.entity.email.MessageType;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ChatMessageRequest {

    String messageText;

    @NotNull
    MessageType messageType;

    String imageUrl;

    String base64Image;
}