package com.along.library.controller;

import com.along.library.dto.request.HideReviewRequest;
import com.along.library.dto.response.LibrarianReviewResponse;
import com.along.library.dto.response.ReviewReportResponse;
import com.along.library.entity.review.ReviewStatus;
import com.along.library.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/librarian/reviews")
@RequiredArgsConstructor
public class LibrarianReviewController {

    private final ReviewService reviewService;

    // Khop pattern: /api/librarian/reviews/**


    @DeleteMapping("/deleteReviewByReportId/{reviewId}/{userId}")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public ResponseEntity<Void> deleteReviewByReportId(
            @PathVariable Long reviewId,
            @PathVariable Integer userId) {

        reviewService.deleteReviewByReportId(reviewId, userId);
        return ResponseEntity.ok().build();
    }


    @PutMapping("hideReviewFromReport/{reviewId}/{userId}")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public ResponseEntity<Void> hideReview(
            @PathVariable Long reviewId,
            @Valid @RequestBody HideReviewRequest request,
            @PathVariable Integer userId
    ) {
        reviewService.hideReviewFromReport(reviewId, request, userId);
        return ResponseEntity.ok().build();
    }


    @GetMapping
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public Page<LibrarianReviewResponse> searchReviews(
            @RequestParam(required = false) String bookName,
            @RequestParam(required = false) String reviewerName,
            @RequestParam(required = false) Integer rating,
            @RequestParam(required = false) ReviewStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return reviewService.searchReviews(bookName, reviewerName, rating, status, page, size);
    }


    @GetMapping("/reported")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public Page<ReviewReportResponse> getReportedReviews(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "false") boolean includeHistory,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return reviewService.getReportedReviews(status, page, size, includeHistory);
    }

    @GetMapping("/reported/{id}")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public ReviewReportResponse getReportDetail(
            @PathVariable("id") Long reportId,
            @RequestParam(defaultValue = "false") boolean includeHistory
    ) {
        return reviewService.getReportById(reportId, includeHistory);
    }

    @PutMapping("/{id}/hide")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public void hideReview(
            @PathVariable("id") Long reviewId,
            @Valid @RequestBody HideReviewRequest request
    ) {
        reviewService.hideReview(reviewId, request);
    }

    @PutMapping("/{id}/unhide")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public void unhideReview(
            @PathVariable("id") Long reviewId
    ) {
        reviewService.unhideReview(reviewId);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public void deleteReview(
            @PathVariable("id") Long reviewId
    ) {
        reviewService.deleteReview(reviewId);
    }

    @GetMapping("ingoreReport/{reportId}/{userId}")
    @PreAuthorize("hasRole('LIBRARIAN') or hasRole('ADMIN')")
    public ResponseEntity<Void> ignoreReport(
            @PathVariable Long reportId,
            @PathVariable Integer userId) {
        reviewService.ignoreReport(reportId, userId);
        return ResponseEntity.ok().build();
    }

}
