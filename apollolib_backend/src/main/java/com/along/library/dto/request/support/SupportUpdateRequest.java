package com.along.library.dto.request.support;

import com.along.library.entity.support.SupportStatus;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.*;
import lombok.experimental.FieldDefaults;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SupportUpdateRequest {

    SupportStatus status;

    Integer assignedToId; // ID thủ thư được gán xử lý

    @Min(value = 1, message = "RATING_MIN")
    @Max(value = 5, message = "RATING_MAX")
    Integer rating;

    @Size(max = 1000, message = "FEEDBACK_TOO_LONG")
    String feedback;
}
