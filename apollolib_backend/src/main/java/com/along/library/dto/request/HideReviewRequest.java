package com.along.library.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class HideReviewRequest {

    @NotBlank
    String reason;
}
