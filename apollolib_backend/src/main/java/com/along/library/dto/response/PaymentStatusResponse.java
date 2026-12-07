package com.along.library.dto.response;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class PaymentStatusResponse {
    private Integer paymentId;
    private String appTransId;
    private String zpTransId;
    private BigDecimal amount;
    private String status;
    private String orderUrl;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
}