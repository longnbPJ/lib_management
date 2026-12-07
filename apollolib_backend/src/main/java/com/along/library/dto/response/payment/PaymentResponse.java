package com.along.library.dto.response.payment;

import com.along.library.entity.payment.PaymentMethod;
import com.along.library.entity.payment.PaymentStatus;
import com.along.library.entity.payment.PaymentType;
import com.along.library.entity.payment.VnpayTransactionStatus;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {
    private Integer paymentId;
    private Integer orderId;
    private BigDecimal amount;
    private PaymentType type;
    private PaymentStatus status;
    private PaymentMethod paymentMethod;
    private String transactionCode;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;

    // VNPay specific
    private String vnpTxnRef;
    private String vnpTransactionNo;
    private String vnpBankCode;
    private String vnpCardType;
    private String vnpResponseCode;
    private VnpayTransactionStatus vnpayStatus;
}