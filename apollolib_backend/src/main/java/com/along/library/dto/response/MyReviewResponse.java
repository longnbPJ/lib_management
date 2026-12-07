package com.along.library.dto.response;

import com.along.library.entity.review.ReviewStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class MyReviewResponse {

    Integer reviewId;
    Integer bookId;

    Integer rating;
    String content;

    ReviewStatus status;
    String hiddenReason;   // neu status = HIDDEN

    boolean editable;      // con quyen sua lan cuoi khong
    boolean edited;        // da sua chua

    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
