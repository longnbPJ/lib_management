package com.along.library.mapper;

import com.along.library.dto.response.BookReviewResponse;
import com.along.library.dto.response.LibrarianReviewResponse;
import com.along.library.dto.response.MyReviewResponse;
import com.along.library.entity.review.Review;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ReviewMapper {

    // list review tren trang sach
    @Mapping(source = "reviewId", target = "reviewId")
    @Mapping(source = "book.bookId", target = "bookId")
    @Mapping(source = "reviewer.accountId", target = "reviewerId")
    @Mapping(source = "reviewer.fullName", target = "reviewerName")
    @Mapping(source = "reviewer.avatar", target = "reviewerAvatar")
    BookReviewResponse toBookReviewResponse(Review review);

    // my review
    @Mapping(source = "reviewId", target = "reviewId")
    @Mapping(source = "book.bookId", target = "bookId")
    MyReviewResponse toMyReviewResponse(Review review);

    // librarian xem review
    @Mapping(source = "reviewId", target = "reviewId")
    @Mapping(source = "book.bookId", target = "bookId")
    @Mapping(source = "book.bookName", target = "bookName")
    @Mapping(source = "book.image", target = "bookImageUrl")
    @Mapping(source = "reviewer.accountId", target = "reviewerId")
    @Mapping(source = "reviewer.fullName", target = "reviewerName")
    @Mapping(source = "reviewer.email", target = "reviewerEmail")
    LibrarianReviewResponse toLibrarianReviewResponse(Review review);
}
