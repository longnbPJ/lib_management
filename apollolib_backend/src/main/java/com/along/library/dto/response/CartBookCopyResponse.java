package com.along.library.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartBookCopyResponse {
    private Integer copyId;
    private String isbn;
    private String bookName;
    private BigDecimal condition;
    private String image;
    private Integer bookId;
    private BigDecimal market_price;
}
