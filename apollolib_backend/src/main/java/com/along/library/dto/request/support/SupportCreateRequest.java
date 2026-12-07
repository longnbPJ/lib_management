package com.along.library.dto.request.support;

import com.along.library.entity.support.SupportCategory;
import com.along.library.entity.support.SupportPriority;
import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SupportCreateRequest {

    @NotBlank(message = "SUBJECT_REQUIRED")
    @Size(max = 255, message = "SUBJECT_TOO_LONG")
    String subject;

    @NotBlank(message = "MESSAGE_REQUIRED")
    String message;

    @Size(max = 500, message = "ATTACHMENT_URL_TOO_LONG")
    String attachment; // URL file đính kèm (nếu có)

    @NotNull(message = "CATEGORY_REQUIRED")
    SupportCategory category;

    SupportPriority priority; // optional, default = normal
}
