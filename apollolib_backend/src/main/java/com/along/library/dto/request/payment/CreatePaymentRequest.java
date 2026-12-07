package com.along.library.dto.request.payment;

import com.along.library.entity.payment.PaymentType;
import jakarta.validation.constraints.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class CreatePaymentRequest {

    @NotNull(message = "Order ID là bắt buộc")
    Integer orderId;

    @NotNull(message = "Số tiền là bắt buộc")
    @DecimalMin(value = "10000", message = "Số tiền tối thiểu là 10,000 VND")
    @DecimalMax(value = "50000000", message = "Số tiền tối đa là 50,000,000 VND")
    BigDecimal amount;

    @NotNull(message = "Loại thanh toán là bắt buộc")
    PaymentType type;

    @Size(max = 255, message = "Mô tả tối đa 255 ký tự")
    String description;

    String bankCode;

    String language;
}