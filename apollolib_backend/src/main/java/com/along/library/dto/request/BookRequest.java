package com.along.library.dto.request;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class BookRequest {
    private Integer bookId;
    private String bookName;
    private String image;
    private Integer publicYear;
    private String author;
    private String description;
    private BigDecimal importPrice;
    private BigDecimal marketPrice;
    private List<Integer> categoryIds;
}
