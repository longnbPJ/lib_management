package com.along.library.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class ReviewCreateRequest {

    @NotNull
    Integer bookId;

    @NotNull
    @Min(1)
    @Max(5)
    Integer rating;

    @NotBlank
    String content;
}