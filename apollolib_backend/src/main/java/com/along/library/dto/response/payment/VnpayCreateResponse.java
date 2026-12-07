package com.along.library.dto.response.payment;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VnpayCreateResponse {
    private Integer paymentId;
    private String vnpTxnRef;
    private String paymentUrl;
    private BigDecimal amount;
    private LocalDateTime expiredAt;
    private String message;
}