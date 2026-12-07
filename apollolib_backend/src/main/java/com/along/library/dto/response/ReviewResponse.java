package com.along.library.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class ReviewResponse {

    private Integer reviewId;
    private Integer bookId;

    private Integer accountId;
    private String accountName;

    private Integer rating;
    private String comment;

    private Integer editCount;
    private String status;

    private String hiddenReason;
    private LocalDateTime hiddenAt;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
