package com.along.library.service;

import com.along.library.dto.request.HideReviewRequest;
import com.along.library.dto.request.ReviewCreateRequest;
import com.along.library.dto.request.ReviewUpdateRequest;
import com.along.library.dto.request.ReviewReportRequest;
import com.along.library.dto.response.BookReviewResponse;
import com.along.library.dto.response.LibrarianReviewResponse;
import com.along.library.dto.response.MyReviewResponse;
import com.along.library.dto.response.ReviewReportResponse;
import com.along.library.dto.response.*;
import com.along.library.entity.review.ReviewStatus;
import org.springframework.data.domain.Page;

public interface ReviewService {

    Page<BookReviewResponse> getAllByBookId(Integer bookId, int page, int size);

    void ignoreReport(Long reportId, Integer handlerId);
    // delete review by report id
    void deleteReviewByReportId(Long reviewId, Integer handlerId);
    // Public: list review theo sách
    Page<BookReviewResponse> getReviewsByBook(Integer bookId, int page, int size);

    // Reader: review của chính mình
    MyReviewResponse getMyReview(Integer bookId, Integer accountId);

    // Reader: check “đủ điều kiện review hay không”
    boolean canReview(Integer bookId, Integer accountId);

    // Reader: tạo review mới
    MyReviewResponse createReview(Integer accountId, ReviewCreateRequest request);

    // Reader: update 1 lần cuối
    MyReviewResponse updateMyReview(Integer accountId, ReviewUpdateRequest request);

    // Librarian: tìm kiếm / lọc review
    Page<LibrarianReviewResponse> searchReviews(String bookName, String reviewerName
            , Integer rating, ReviewStatus status, int page, int size);

    // Librarian: xem các báo cáo review (reported)
    Page<ReviewReportResponse> getReportedReviews(String status, int page, int size, boolean includeHistory);

    // Librarian: xem chi tiết 1 report
    ReviewReportResponse getReportById(Long reportId, boolean includeHistory);

    // Librarian: ẩn / hiện / xóa (soft delete)
    void hideReview(Long reviewId, HideReviewRequest request);

    void hideReviewFromReport(Long reviewId, HideReviewRequest request, Integer handlerId);

    void unhideReview(Long reviewId);

    void deleteReview(Long reviewId);

    // Report review (user báo cáo review vi phạm)
    void reportReview(ReviewReportRequest request);
}
