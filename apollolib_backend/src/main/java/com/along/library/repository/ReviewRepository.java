package com.along.library.repository;

import com.along.library.entity.review.Review;
import com.along.library.entity.review.ReviewStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    // list review cho book (chi VISIBLE)
    Page<Review> findByBook_BookIdAndStatusOrderByCreatedAtDesc(
            Integer bookId,
            ReviewStatus status,
            Pageable pageable
    );

    // my review (bo qua DELETED)
    Optional<Review> findByBook_BookIdAndReviewer_AccountIdAndStatusNot(
            Integer bookId,
            Integer reviewerId,
            ReviewStatus status
    );

    boolean existsByBook_BookIdAndReviewer_AccountIdAndStatusNot(
            Integer bookId,
            Integer reviewerId,
            ReviewStatus status
    );

    // cho Librarian
    Page<Review> findByBook_BookId(Integer bookId, Pageable pageable);

    Page<Review> findByStatus(ReviewStatus status, Pageable pageable);

    Page<Review> findByBook_BookIdAndStatus(
            Integer bookId, ReviewStatus status, Pageable pageable);





    @Query("""
    SELECT r FROM Review r
    WHERE (:bookName IS NULL OR LOWER(r.book.bookName) LIKE LOWER(CONCAT('%', :bookName, '%')))
      AND (:reviewerName IS NULL OR LOWER(r.reviewer.fullName) LIKE LOWER(CONCAT('%', :reviewerName, '%')))
      AND (:rating IS NULL OR r.rating = :rating)
      AND (:status IS NULL OR r.status = :status)
    """)
    Page<Review> searchReviews(
            @Param("bookName") String bookName,
            @Param("reviewerName") String reviewerName,
            @Param("rating") Integer rating,
            @Param("status") ReviewStatus status,
            Pageable pageable
    );



}
