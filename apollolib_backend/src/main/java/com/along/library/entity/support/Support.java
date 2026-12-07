package com.along.library.entity.support;

import com.along.library.entity.account.Account;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "support")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class Support {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Integer supportId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id")
    Account account;

    @Column(unique = true, length = 50)
    String ticketCode;

    @Column(nullable = false)
    String subject;

    @Column(columnDefinition = "NVARCHAR(MAX)", nullable = false)
    String message;

    @Column(length = 500)
    String attachment;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    SupportPriority priority = SupportPriority.normal;

    @Enumerated(EnumType.STRING)
    @Column(length = 50)
    SupportCategory category;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    SupportStatus status = SupportStatus.open;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    Account assignedTo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by")
    Account closedBy;

    @CreationTimestamp
    @Column(updatable = false)
    LocalDateTime createdAt;

    @UpdateTimestamp
    LocalDateTime updatedAt;

    LocalDateTime closedAt;

    @Column(nullable = true)
    Integer rating;

    @Column(length = 1000)
    String feedback;

    LocalDateTime lastMessageAt;

    @Builder.Default
    @Column(nullable = false)
    Integer unreadCountReader = 0;

    @Builder.Default
    @Column(nullable = false)
    Integer unreadCountLibrarian = 0;
}