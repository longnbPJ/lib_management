package com.along.library.dto.request;

import lombok.Data;

@Data
public class ReviewReportRequest {
    private Long reviewId;
    private Integer handlerId;
    private String reason;
}
