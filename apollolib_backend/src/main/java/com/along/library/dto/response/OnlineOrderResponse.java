package com.along.library.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OnlineOrderResponse {

    private Integer orderId;
    private String borrowerName;

    private LocalDateTime borrowDate;
    private LocalDateTime feeStartDate;
    private LocalDateTime returnDeadline;

    private BigDecimal depositAmount;
    private BigDecimal totalAmount;
    private BigDecimal shippingFee;

    private Integer paymentId;
    private String vnpTxnRef;
    private String paymentUrl;
    private String trackingCode;
    private LocalDateTime paymentExpiredAt;

    private String message;
}
