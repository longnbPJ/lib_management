package com.along.library.dto.request;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class BorrowOrderUpdateRequest {
    private Integer orderId;
    private BigDecimal returnCondition;
    private boolean lost;
}
