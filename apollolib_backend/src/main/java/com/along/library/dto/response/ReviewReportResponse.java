package com.along.library.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReviewReportResponse {

    Long reportId;
    String status;
    String reason;
    LocalDateTime createdAt;
    LocalDateTime handledAt;

    Long reporterId;
    String reporterName;

    String handledByName;

    Long reviewId;
    String reviewContent;
    Integer rating;

    Long bookId;
    String bookName;

    Long reviewerId;
    String reviewerName;

    List<BorrowOrderResponse> borrowerHistory;
}