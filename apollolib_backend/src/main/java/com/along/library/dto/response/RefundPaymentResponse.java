package com.along.library.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class RefundPaymentResponse {
    private Integer paymentId;
    private Integer orderId;
    private BigDecimal amount;
    private String type;
    private String status;
    private String paymentMethod;
    private String transactionCode;
    private String description;
    private String note;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime paidAt;

    private String bankAccountNumber;
    private String bankName;
    private String bankCode;
}
