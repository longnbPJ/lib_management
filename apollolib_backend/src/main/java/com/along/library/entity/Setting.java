package com.along.library.entity;

import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Table(name = "setting")
public class Setting {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "setting_id", columnDefinition = "INT IDENTITY PRIMARY KEY")
    Integer settingId;

    @Column(name = "base_fee", nullable = false, columnDefinition = "DECIMAL(10,2)")
    BigDecimal baseFee;

    @Column(name = "base_period_days", nullable = false, columnDefinition = "INT")
    Integer basePeriodDays;

    @Column(name = "extra_fee_per_day", nullable = false, columnDefinition = "DECIMAL(10,2)")
    BigDecimal extraFeePerDay;

    @Column(name = "return_deadline", nullable = false, columnDefinition = "INT")
    Integer returnDeadline;

    @CreationTimestamp
    @Column(name = "effective_date", updatable = false, columnDefinition = "DATETIME2 DEFAULT SYSDATETIME()")
    LocalDateTime effectiveDate;

    @PrePersist
    public void prePersist() {
        if (effectiveDate == null)
            effectiveDate = LocalDateTime.now();
    }
}
