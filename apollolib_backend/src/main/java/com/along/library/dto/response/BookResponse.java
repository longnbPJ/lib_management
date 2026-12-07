package com.along.library.dto.response;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class BookResponse {
    private Integer bookId;
    private String bookName;
    private String image;
    private Integer publicYear;
    private String author;
    private String description;
    private BigDecimal importPrice;
    private BigDecimal marketPrice;
    private List<CategoryResponse> categories;
}
