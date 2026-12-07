package com.along.library.entity.review;

import com.along.library.entity.account.Account;
import com.along.library.entity.book.Book;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "review")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "review_id")
    Long reviewId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    Book book;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    Account reviewer;

    @Column(name = "rating", nullable = false)
    Integer rating; // 1-5

    @Column(name = "comment", nullable = false, columnDefinition = "NVARCHAR(MAX)")
    String content;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    ReviewStatus status = ReviewStatus.VISIBLE;

    // chi dung khi status = HIDDEN
    @Column(name = "hidden_reason", columnDefinition = "NVARCHAR(500)")
    String hiddenReason;

    @Column(name = "edit_count", nullable = false)
    boolean edited = false;

    @Column(name = "created_at", nullable = false)
    LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    LocalDateTime updatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hidden_by_reporter_id")
    Account hiddenByReporter;

    @Column(name = "hidden_at")
    LocalDateTime hiddenAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (updatedAt == null) updatedAt = LocalDateTime.now();
        if (status == null) status = ReviewStatus.VISIBLE;
        // edited default false
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
