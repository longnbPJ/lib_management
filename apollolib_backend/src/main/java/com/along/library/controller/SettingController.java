package com.along.library.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.along.library.dto.request.SettingRequest;
import com.along.library.dto.request.SortField;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.SettingResponse;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.service.SettingService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SettingController {

    SettingService settingService;

    @GetMapping
    public ApiResponse<Page<SettingResponse>> getAllSettings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) BigDecimal baseFee,
            @RequestParam(required = false) Integer basePeriodDays,
            @RequestParam(required = false) BigDecimal extraFeePerDay,
            @RequestParam(required = false) Integer returnDeadline,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {

        List<SortField> sortList = List.of();
        if (sort != null && !sort.isBlank()) {
            try {
                ObjectMapper mapper = new ObjectMapper();
                sortList = Arrays.asList(mapper.readValue(sort, SortField[].class));
            } catch (Exception e) {
                throw new AppException(ErrorCode.INVALID_REQUEST);
            }
        }

        Page<SettingResponse> result = settingService.getAllSettings(
                page, size, sortList, keyword, baseFee, basePeriodDays,
                extraFeePerDay, returnDeadline, startDate, endDate
        );

        return ApiResponse.<Page<SettingResponse>>builder()
                .result(result)
                .build();
    }


    // TẠO SETTING MỚI
    @PostMapping
    public ApiResponse<Void> createSetting(@RequestBody SettingRequest request) {
        settingService.createSetting(request);
        return ApiResponse.<Void>builder()
                .message("Tạo cấu hình thành công")
                .build();
    }


    // LẤY SETTING MỚI NHẤT (dùng khi tính phí)
    @GetMapping("/latest")
    public ApiResponse<SettingResponse> getLatestSetting() {
        return ApiResponse.<SettingResponse>builder()
                .result(settingService.getLatestSetting())
                .build();
    }
}
