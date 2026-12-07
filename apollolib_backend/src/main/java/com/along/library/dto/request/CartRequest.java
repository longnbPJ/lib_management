package com.along.library.dto.request;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class CartRequest {
    private Integer accountId;
    private Integer bookId;
    private BigDecimal condition;
    private Integer copyId;
}
