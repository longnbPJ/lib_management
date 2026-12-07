package com.along.library.entity.payment;

import com.along.library.entity.account.Account;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "payment_log")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class PaymentLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Integer logId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payment_id")
    Payment payment;

    @Column(name = "old_status", length = 20)
    String oldStatus;

    @Column(name = "new_status", length = 20)
    String newStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "action", length = 50)
    PaymentLogAction paymentLogAction;

    @Column(length = 500)
    String message;

    @Column(name = "raw_data", columnDefinition = "NVARCHAR(MAX)")
    String rawData;

    @Column(name = "created_at")
    @Builder.Default
    LocalDateTime createdAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    Account createdBy;
}