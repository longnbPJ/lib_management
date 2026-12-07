package com.along.library.dto.response;

import com.along.library.entity.order.BorrowOrderStatus;
import com.along.library.entity.payment.PaymentMethod;
import com.along.library.entity.payment.PaymentStatus;
import com.along.library.entity.payment.PaymentType;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class PaymentHistoryResponse {
    private Integer paymentId;
    private Integer orderId;

    private BigDecimal amount;
    private PaymentType type;
    private PaymentStatus status;
    private PaymentMethod paymentMethod;
    private String transactionCode;

    private LocalDateTime createdAt;
    private LocalDateTime paidAt;

    private BorrowOrderStatus orderStatus;

    List<BorrowedBookItemResponse> books;

    public PaymentHistoryResponse(
            Integer paymentId,
            Integer orderId,
            BigDecimal amount,
            PaymentType type,
            PaymentStatus status,
            PaymentMethod paymentMethod,
            String transactionCode,
            LocalDateTime createdAt,
            LocalDateTime paidAt,
            BorrowOrderStatus orderStatus
    ) {
        this.paymentId = paymentId;
        this.orderId = orderId;
        this.amount = amount;
        this.type = type;
        this.status = status;
        this.paymentMethod = paymentMethod;
        this.transactionCode = transactionCode;
        this.createdAt = createdAt;
        this.paidAt = paidAt;
        this.orderStatus = orderStatus;
        this.books = new ArrayList<>();
    }

}
