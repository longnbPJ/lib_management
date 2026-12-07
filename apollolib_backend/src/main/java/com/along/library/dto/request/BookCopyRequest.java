package com.along.library.dto.request;

import com.along.library.entity.book.BookCopyStatus;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BookCopyRequest {
    private String isbn;
    private Integer bookId;
    private String copyCode;
    private BookCopyStatus status;
    private BigDecimal bookCopyCondition;
}
