package com.along.library.dto.response;

import lombok.Data;

@Data
public class GhnCreateOrderResponse {
    private int code;
    private String message;
    private GhnOrderData data;

    @Data
    public static class GhnOrderData {
        private String order_code;
        private int total_fee;
    }
}
