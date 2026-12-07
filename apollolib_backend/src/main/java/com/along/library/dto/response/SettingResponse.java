package com.along.library.dto.response;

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
public class SettingResponse {
    Integer settingId;
    BigDecimal baseFee;
    Integer basePeriodDays;
    BigDecimal extraFeePerDay;
    Integer returnDeadline;
    LocalDateTime effectiveDate;
}
