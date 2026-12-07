package com.along.library.dto.request;

import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AccountLibrarianRequest {

    @NotBlank(message = "FULLNAME_REQUIRED")
    @Size(max = 255, message = "INVALID_KEY")
    String fullName;

    @NotBlank(message = "EMAIL_REQUIRED")
    @Email(message = "INVALID_EMAIL_FORMAT")
    @Size(max = 100, message = "INVALID_EMAIL_LENGTH")
    String email;

    @NotBlank(message = "PHONE_REQUIRED")
    @Pattern(regexp = "^(0[0-9]{9,10})$", message = "INVALID_PHONE_FORMAT")
    String phone;

    @Size(max = 255, message = "ADDRESS_INVALID")
    String address;
}
