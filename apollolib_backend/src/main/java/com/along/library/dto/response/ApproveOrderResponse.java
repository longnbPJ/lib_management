package com.along.library.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ApproveOrderResponse {
    private Integer orderId;
    private String ghnOrderCode;
    private String message;
}
