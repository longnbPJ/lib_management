package com.along.library.entity.review;

import com.along.library.entity.account.Account;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "review_report")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReviewReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "report_id")
    private Integer reportId;

    @ManyToOne
    @JoinColumn(name = "review_id", nullable = false)
    private Review review;

    @ManyToOne
    @JoinColumn(name = "reporter_id", nullable = false)
    private Account reporter;

    @Column(name = "reason")
    private String reason;

    // pending / resolved_clean / resolved_hidden / resolved_deleted
    @Column(name = "status", nullable = false)
    private String status = "pending";

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    // Thu thu xu ly
    @ManyToOne
    @JoinColumn(name = "handled_by")
    private Account handledBy;

    @Column(name = "handled_at")
    private LocalDateTime handledAt;
}
