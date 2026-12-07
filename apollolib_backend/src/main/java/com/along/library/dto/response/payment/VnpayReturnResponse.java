package com.along.library.dto.response.payment;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VnpayReturnResponse {
    private boolean success;
    private String vnpTxnRef;
    private String vnpTransactionNo;
    private String vnpResponseCode;
    private String message;
    private Integer orderId;
    private String amount;
}