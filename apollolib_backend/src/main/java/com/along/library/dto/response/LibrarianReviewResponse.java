package com.along.library.dto.response;

import com.along.library.entity.review.ReviewStatus;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class LibrarianReviewResponse {

    Integer reviewId;

    Integer bookId;
    String bookName;
    String bookImageUrl;

    Integer reviewerId;
    String reviewerName;
    String reviewerEmail;

    Integer rating;
    String content;

    ReviewStatus status;
    String hiddenReason;

    boolean edited;

    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
