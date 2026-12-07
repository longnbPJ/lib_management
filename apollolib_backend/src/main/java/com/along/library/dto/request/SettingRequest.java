package com.along.library.dto.request;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class SettingRequest {
    @NotNull(message = "FIELD_REQUIRED")
    BigDecimal baseFee;
    @NotNull(message = "FIELD_REQUIRED")
    Integer basePeriodDays;
    @NotNull(message = "FIELD_REQUIRED")
    BigDecimal extraFeePerDay;
    @NotNull(message = "FIELD_REQUIRED")
    Integer returnDeadline;
    @FutureOrPresent(message = "NOT_BE_IN_PAST")
    LocalDateTime effectiveDate;
}
