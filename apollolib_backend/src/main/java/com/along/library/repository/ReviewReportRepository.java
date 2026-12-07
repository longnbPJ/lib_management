package com.along.library.repository;

import com.along.library.entity.review.ReviewReport;
import com.along.library.entity.review.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewReportRepository extends JpaRepository<ReviewReport, Long> {

    List<ReviewReport> findAllByReview_ReviewId(Long reviewId);

    List<ReviewReport> findByReview(Review review);
    Page<ReviewReport> findByStatus(String status, Pageable pageable);
    Page<ReviewReport> findByStatusIgnoreCase(String status, Pageable pageable);


}