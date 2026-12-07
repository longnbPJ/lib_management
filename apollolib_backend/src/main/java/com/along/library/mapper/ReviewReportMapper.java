package com.along.library.mapper;

import com.along.library.dto.response.ReviewReportResponse;
import com.along.library.entity.review.ReviewReport;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;


@Mapper(componentModel = "spring", uses = {BorrowOrderMapper.class})
public interface ReviewReportMapper {
    @Mapping(target = "reviewId", source = "review.reviewId")
    @Mapping(target = "bookId", source = "review.book.bookId")
    @Mapping(target = "bookName", source = "review.book.bookName")
    @Mapping(target = "reviewerId", expression = "java(toLong(report.getReview().getReviewer().getAccountId()))")
    @Mapping(target = "reviewerName", source = "review.reviewer.fullName")
    @Mapping(target = "reporterId", expression = "java(toLong(report.getReporter().getAccountId()))")
    @Mapping(target = "reporterName", source = "reporter.fullName")
    @Mapping(target = "reviewContent", source = "review.content")
    @Mapping(target = "rating", source = "review.rating")
    @Mapping(target = "handledByName", source = "handledBy.fullName")
    @Mapping(target = "borrowerHistory", ignore = true)
    ReviewReportResponse toResponse(ReviewReport report);

    default Long toLong(Integer value) {
        return value != null ? value.longValue() : null;
    }

}

