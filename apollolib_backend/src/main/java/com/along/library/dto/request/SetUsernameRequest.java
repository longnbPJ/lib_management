package com.along.library.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SetUsernameRequest {

    @NotBlank(message = "USERNAME_REQUIRED")
    @Size(min = 4, max = 50, message = "USERNAME_INVALID")
    String userName;
}