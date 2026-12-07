package com.along.library.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreatePaymentResponse {
    private boolean success;
    private String orderUrl;
    private String zpTransToken;
    private String appTransId;
    private Integer paymentId;
    private String message;
}