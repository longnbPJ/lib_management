package com.along.library.dto.request;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class CartDeleteGroupRequest {
    private Integer accountId;
    private Integer bookId;
    private BigDecimal condition;
}
