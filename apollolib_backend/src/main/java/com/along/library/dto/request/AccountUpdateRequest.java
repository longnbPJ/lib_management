package com.along.library.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AccountUpdateRequest {

    String fullName;

    @NotBlank(message = "EMAIL_REQUIRED")
    @Email(message = "INVALID_EMAIL_FORMAT")
    @Pattern(
            regexp = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
            message = "INVALID_EMAIL_FORMAT"
    )
    @Size(max = 100, message = "INVALID_EMAIL_FORMAT")
    String email;

    @NotBlank(message = "PHONE_REQUIRED")
    @Pattern(
            regexp = "^(0[0-9]{9,10})$",
            message = "INVALID_PHONE_FORMAT"
    )
    @Size(max = 20, message = "INVALID_PHONE_FORMAT")
    String phone;

    @Size(max = 255, message = "INVALID_KEY")
    String address;
}
