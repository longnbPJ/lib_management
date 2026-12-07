package com.along.library.dto.response;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BookReviewResponse {

    Integer reviewId;
    Integer bookId;

    Integer reviewerId;
    String reviewerName;
    String reviewerAvatar; // dung field avatar string trong Account

    Integer rating;
    String content;

    boolean edited;
    LocalDateTime createdAt;
    LocalDateTime updatedAt;
}
