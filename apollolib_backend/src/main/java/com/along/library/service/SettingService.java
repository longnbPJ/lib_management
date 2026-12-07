package com.along.library.service;

import com.along.library.dto.request.SettingRequest;
import com.along.library.dto.request.SortField;
import com.along.library.dto.response.SettingResponse;
import org.springframework.data.domain.Page;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface SettingService {
    void createSetting(SettingRequest request);
    Page<SettingResponse> getAllSettings(
            int page,
            int size,
            List<SortField> sort,
            String keyword,
            BigDecimal baseFee,
            Integer basePeriodDays,
            BigDecimal extraFeePerDay,
            Integer returnDeadline,
            LocalDate startDate,
            LocalDate endDate);
    SettingResponse getLatestSetting();
}
