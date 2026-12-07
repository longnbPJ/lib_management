package com.along.library.service.impl;

import com.along.library.dto.request.HideReviewRequest;
import com.along.library.dto.request.ReviewCreateRequest;
import com.along.library.dto.request.ReviewUpdateRequest;
import com.along.library.dto.request.ReviewReportRequest;
import com.along.library.dto.response.*;
import com.along.library.repository.*;
import com.along.library.dto.response.*;
import com.along.library.entity.account.Account;
import com.along.library.entity.book.Book;
import com.along.library.entity.review.Review;
import com.along.library.entity.review.ReviewReport;
import com.along.library.entity.review.ReviewStatus;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.BorrowOrderMapper;
import com.along.library.mapper.ReviewMapper;
import com.along.library.mapper.ReviewReportMapper;
import com.along.library.repository.*;
import com.along.library.service.ReviewService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookRepository bookRepository;
    private final AccountRepository accountRepository;
    private final BorrowOrderDetailRepository borrowOrderDetailRepository;
    private final ReviewMapper reviewMapper;
    private final ReviewReportRepository reviewReportRepository;
    private final BorrowOrderRepository borrowOrderRepository;
    private final BorrowOrderMapper borrowOrderMapper;
    @Autowired
    private final ReviewReportMapper reportMapper;

    @Override public Page<BookReviewResponse> getAllByBookId(Integer bookId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size,
                Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("reviewId")));
        Page<Review> reviewPage = reviewRepository.findByBook_BookIdAndStatus(bookId, ReviewStatus.VISIBLE, pageable);
        return reviewPage.map(reviewMapper::toBookReviewResponse);
    }

    @Override
    public void ignoreReport(Long reportId, Integer handlerId) {

        ReviewReport report = reviewReportRepository.findById(reportId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_REPORT_NOT_FOUND));

        Account handler = accountRepository.findById(handlerId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        report.setStatus("IGNORED");
        report.setHandledBy(handler);
        report.setHandledAt(LocalDateTime.now());

        reviewReportRepository.save(report);

    }

    @Override
    @Transactional
    public void deleteReviewByReportId(Long reviewId, Integer handlerId) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));

//        if (review.getStatus() == ReviewStatus.DELETED) {
//            throw new AppException(ErrorCode.INVALID_DATA);
//        }

        review.setStatus(ReviewStatus.DELETED);
        review.setUpdatedAt(LocalDateTime.now());
        reviewRepository.save(review);


        List<ReviewReport> allReports = reviewReportRepository
                .findAllByReview_ReviewId(reviewId);

        Account handler = accountRepository.findById(handlerId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        for (ReviewReport r : allReports) {
            r.setStatus("RESOLVED_DELETED");
            r.setHandledBy(handler);
            r.setHandledAt(LocalDateTime.now());
        }

        reviewReportRepository.saveAll(allReports);

    }

    // ================== PUBLIC ==================
    @Override
    public Page<BookReviewResponse> getReviewsByBook(Integer bookId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<Review> reviews = reviewRepository
                .findByBook_BookIdAndStatusOrderByCreatedAtDesc(
                        bookId,
                        ReviewStatus.VISIBLE,
                        pageable
                );

        return reviews.map(reviewMapper::toBookReviewResponse);
    }

    // ================== READER ==================

    @Override
    public MyReviewResponse getMyReview(Integer bookId, Integer accountId) {
        Review review = reviewRepository
                .findByBook_BookIdAndReviewer_AccountIdAndStatusNot(
                        bookId,
                        accountId,
                        ReviewStatus.DELETED
                )
                .orElse(null);

        if (review == null) {
            return null; // FE hieu la chua co review
        }

        MyReviewResponse res = reviewMapper.toMyReviewResponse(review);
        res.setEditable(!review.isEdited() && review.getStatus() != ReviewStatus.DELETED);
        return res;
    }

    @Override
    public boolean canReview(Integer bookId, Integer accountId) {
        // 1) Da tung muon sach nay chua?
        boolean hasBorrowed = borrowOrderDetailRepository
                .existsByOrder_Borrower_AccountIdAndCopy_Book_BookId(
                        accountId,
                        bookId
                );
        if (!hasBorrowed) {
            return false;
        }

        // 2) Da co review chua (bo qua DELETED)
        boolean exists = reviewRepository
                .existsByBook_BookIdAndReviewer_AccountIdAndStatusNot(
                        bookId,
                        accountId,
                        ReviewStatus.DELETED
                );

        return !exists;
    }

    @Override
    @Transactional
    public MyReviewResponse createReview(Integer accountId, ReviewCreateRequest request) {
        Integer bookId = request.getBookId();

        // Neu khong du dieu kien review (chua muon / da review) thi throw
        if (!canReview(bookId, accountId)) {
            throw new AppException(ErrorCode.CANNOT_REVIEW_BOOK);
        }

        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new AppException(ErrorCode.BOOK_NOT_FOUND));

        Account reviewer = accountRepository.findById(accountId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        Review review = Review.builder()
                .book(book)
                .reviewer(reviewer)
                .rating(request.getRating())
                .content(request.getContent())
                .status(ReviewStatus.VISIBLE)
                .edited(false)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        Review saved = reviewRepository.save(review);

        MyReviewResponse res = reviewMapper.toMyReviewResponse(saved);
        res.setEditable(true);
        return res;
    }

    @Override
    @Transactional
    public MyReviewResponse updateMyReview(Integer accountId, ReviewUpdateRequest request) {
        Review review = reviewRepository.findById(request.getReviewId())
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));

        // Chi chinh chu moi duoc sua
        if (!review.getReviewer().getAccountId().equals(accountId)) {
            throw new AppException(ErrorCode.UNAUTHORIZED);
        }

        // Khong cho sua neu da DELETED hoac da edited = true
        if (review.getStatus() == ReviewStatus.DELETED || review.isEdited()) {
            throw new AppException(ErrorCode.REVIEW_EDIT_LIMIT_REACHED);
        }

        review.setRating(request.getRating());
        review.setContent(request.getContent());
        review.setEdited(true);
        review.setUpdatedAt(LocalDateTime.now());

        Review saved = reviewRepository.save(review);

        MyReviewResponse res = reviewMapper.toMyReviewResponse(saved);
        res.setEditable(false);
        return res;
    }

    // ================== LIBRARIAN ==================

    @Override
    public Page<LibrarianReviewResponse> searchReviews(
            String bookName,
            String reviewerName,
            Integer rating,
            ReviewStatus status,
            int page,
            int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<Review> reviews = reviewRepository.searchReviews(
                bookName,
                reviewerName,
                rating,
                status,
                pageable
        );

        return reviews.map(reviewMapper::toLibrarianReviewResponse);
    }



    @Override
    @Transactional
    public void hideReviewFromReport(Long reviewId, HideReviewRequest request, Integer handlerId) {

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));

//        if (review.getStatus() == ReviewStatus.DELETED) {
//            throw new AppException(ErrorCode.INVALID_DATA);
//        }

        review.setStatus(ReviewStatus.HIDDEN);
        review.setHiddenReason(request.getReason());
        review.setUpdatedAt(LocalDateTime.now());
        review.setHiddenAt(LocalDateTime.now());

        Account handler = accountRepository.findById(handlerId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
        review.setHiddenByReporter(handler);

        reviewRepository.save(review);

        List<ReviewReport> reports = reviewReportRepository
                .findAllByReview_ReviewId(reviewId);
        for (ReviewReport r : reports) {
            r.setStatus("RESOLVED_HIDDEN");
            r.setHandledBy(handler);
            r.setHandledAt(LocalDateTime.now());
        }

        reviewReportRepository.saveAll(reports);
    }

    @Override
    @Transactional
    public void hideReview(Long reviewId, HideReviewRequest request) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));

        if (review.getStatus() == ReviewStatus.DELETED) {
            throw new AppException(ErrorCode.INVALID_DATA);
        }

        review.setStatus(ReviewStatus.HIDDEN);
        review.setHiddenReason(request.getReason());
        review.setUpdatedAt(LocalDateTime.now());
    }

    @Override
    @Transactional
    public void unhideReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));

        if (review.getStatus() == ReviewStatus.DELETED) {
            throw new AppException(ErrorCode.INVALID_DATA);
        }

        review.setStatus(ReviewStatus.VISIBLE);
        review.setHiddenReason(null);
        review.setUpdatedAt(LocalDateTime.now());
    }

    @Override
    @Transactional
    public void deleteReview(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_NOT_FOUND));

        review.setStatus(ReviewStatus.DELETED);
        review.setHiddenReason(null);
        review.setUpdatedAt(LocalDateTime.now());
    }

    // ================== REPORT REVIEW ==================

    @Override
    @Transactional
    public void reportReview(ReviewReportRequest request) {
        Review review = reviewRepository.findById(request.getReviewId())
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_REPORT_NOT_FOUND));

        Account reporter = accountRepository.findById(request.getHandlerId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        ReviewReport report = ReviewReport.builder()
                .review(review)
                .reporter(reporter)
                .reason(request.getReason())
                .status("PENDING")
                .createdAt(LocalDateTime.now())
                .build();

        reviewReportRepository.save(report);
    }


    @Override
    public Page<ReviewReportResponse> getReportedReviews(String status, int page, int size, boolean includeHistory) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        Page<ReviewReport> reports = (status == null || status.isBlank())
                ? reviewReportRepository.findAll(pageable)
                : reviewReportRepository.findByStatusIgnoreCase(status, pageable);

        return reports.map(r -> enrichWithHistory(reportMapper.toResponse(r), r, includeHistory));
    }

    @Override
    public ReviewReportResponse getReportById(Long reportId, boolean includeHistory) {
        ReviewReport report = reviewReportRepository.findById(reportId)
                .orElseThrow(() -> new AppException(ErrorCode.REVIEW_REPORT_NOT_FOUND));

        return enrichWithHistory(reportMapper.toResponse(report), report, includeHistory);
    }


    private ReviewReportResponse enrichWithHistory(ReviewReportResponse response, ReviewReport report, boolean includeHistory) {
        if (includeHistory && report.getReview() != null && report.getReview().getReviewer() != null) {
            Integer accountId = report.getReview().getReviewer().getAccountId();
            if (accountId != null) {
                response.setBorrowerHistory(getBorrowerHistory(accountId));
            }
        }
        return response;
    }

    private List<BorrowOrderResponse> getBorrowerHistory(Integer accountId) {
        return borrowOrderRepository.findTop5ByBorrower_AccountIdOrderByBorrowDateDesc(accountId)
                .stream()
                .map(borrowOrderMapper::toResponse)
                .collect(Collectors.toList());
    }

}


