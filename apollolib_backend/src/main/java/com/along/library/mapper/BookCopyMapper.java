package com.along.library.mapper;

import com.along.library.dto.request.BookCopyRequest;
import com.along.library.dto.response.BookCopyResponse;
import com.along.library.entity.book.BookCopy;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface BookCopyMapper {

    BookCopyMapper INSTANCE = Mappers.getMapper(BookCopyMapper.class);

    List<BookCopyResponse> toBookCopyResponses(List<BookCopy> bookCopies);

    BookCopy toEntity(BookCopyRequest request);

    @Mapping(target = "bookId", source = "book.bookId")
    @Mapping(target = "bookName", source = "book.bookName")
    @Mapping(target = "author", source = "book.author")
    @Mapping(target = "isbn", source = "isbn")
    @Mapping(target = "importPrice", source = "book.importPrice")
    @Mapping(target = "marketPrice", source = "book.marketPrice")
    @Mapping(target = "finalPrice", expression = "java(calculateFinalPrice(bookCopy.getBook().getMarketPrice(), bookCopy.getBookCopyCondition()))")
    BookCopyResponse toResponse(BookCopy bookCopy);

    // Thêm method helper
    default java.math.BigDecimal calculateFinalPrice(java.math.BigDecimal marketPrice, java.math.BigDecimal condition) {
        if (marketPrice == null || condition == null) return java.math.BigDecimal.ZERO;
        return marketPrice.multiply(condition);
    }
}
