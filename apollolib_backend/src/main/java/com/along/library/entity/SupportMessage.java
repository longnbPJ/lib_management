package com.along.library.entity;

import com.along.library.entity.account.Account;
import com.along.library.entity.email.MessageType;
import com.along.library.entity.support.Support;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "support_message")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SupportMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long messageId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "support_id", nullable = false)
    Support support;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sender_id", nullable = false)
    Account sender;

    @Column(columnDefinition = "NVARCHAR(MAX)")
    String messageText;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    MessageType messageType;

    @Column(length = 500)
    String imageUrl;

    @Builder.Default
    @Column(nullable = false)
    Boolean isRead = false;

    @Builder.Default
    @Column(nullable = false)
    Boolean isDeleted = false;

    @CreationTimestamp
    @Column(updatable = false)
    LocalDateTime createdAt;

    @UpdateTimestamp
    LocalDateTime updatedAt;
}