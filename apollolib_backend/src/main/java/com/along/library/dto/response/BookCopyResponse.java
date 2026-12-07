package com.along.library.dto.response;

import com.along.library.entity.book.BookCopyStatus;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BookCopyResponse {
    private Integer bookCopyId;
    private String isbn;
    private Integer bookId;
    private String copyCode;
    private BookCopyStatus status;
    private BigDecimal bookCopyCondition;
    private String bookName;
    private String author;
    private BigDecimal importPrice;
    private BigDecimal finalPrice;
    private BigDecimal marketPrice;
}
