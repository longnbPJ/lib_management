package com.along.library.entity.email;

import com.along.library.entity.order.BorrowOrder;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "email_remind")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class EmailRemind {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "remind_id")
    Long remindId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    BorrowOrder order;

    @Enumerated(EnumType.STRING)
    @Column(name = "remind_type", nullable = false, length = 30)
    EmailRemindType remindType;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    EmailRemindStatus status = EmailRemindStatus.sent;

    @Column(name = "sent_at", nullable = false)
    LocalDateTime sentAt;

    @Column(name = "sent_date", nullable = false)
    LocalDate sentDate;

    @Column(name = "email_to", length = 255)
    String emailTo;

    @Column(name = "subject", length = 255)
    String subject;

    @Lob
    @Column(name = "body")
    String body;

    @Column(name = "error_message", length = 1000)
    String errorMessage;

    @PrePersist
    void prePersist() {
        if (sentAt == null) sentAt = LocalDateTime.now();
        if (sentDate == null) sentDate = sentAt.toLocalDate();
        if (status == null) status = EmailRemindStatus.sent;
    }
}
