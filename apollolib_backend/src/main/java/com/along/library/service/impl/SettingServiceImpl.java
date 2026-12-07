package com.along.library.service.impl;

import com.along.library.dto.request.SettingRequest;
import com.along.library.dto.request.SortField;
import com.along.library.dto.response.SettingResponse;
import com.along.library.entity.Setting;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.SettingMapper;
import com.along.library.repository.SettingRepository;
import com.along.library.service.SettingService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SettingServiceImpl implements SettingService {

    SettingRepository settingRepository;
    SettingMapper settingMapper;

    @Override
    public void createSetting(SettingRequest request) {
        if (request.getEffectiveDate() != null
                && request.getEffectiveDate().isBefore(LocalDateTime.now())) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }

        Setting latest = settingRepository.findTopByOrderByEffectiveDateDesc().orElse(null);

        if (latest != null && request.getEffectiveDate() != null &&
                request.getEffectiveDate().isBefore(latest.getEffectiveDate())) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }

        Setting setting = settingMapper.toSetting(request);

        if (setting.getEffectiveDate() == null) {
            setting.setEffectiveDate(LocalDateTime.now());
        }

        settingRepository.save(setting);
    }

    @Override
    public Page<SettingResponse> getAllSettings(
            int page,
            int size,
            List<SortField> sort,
            String keyword,
            BigDecimal baseFee,
            Integer basePeriodDays,
            BigDecimal extraFeePerDay,
            Integer returnDeadline,
            LocalDate startDate,
            LocalDate endDate) {

        // Build Sort - FIX: sort theo effectiveDate thay vì createdAt
        Sort sortObj;
        if (sort == null || sort.isEmpty()) {
            sortObj = Sort.by("effectiveDate").descending();
        } else {
            List<Sort.Order> orders = sort.stream()
                    .map(s -> new Sort.Order(
                            "desc".equalsIgnoreCase(s.getDir()) ? Sort.Direction.DESC : Sort.Direction.ASC,
                            s.getField()))
                    .toList();
            sortObj = Sort.by(orders);
        }

        Pageable pageable = PageRequest.of(page, size, sortObj);

        Specification<Setting> spec = Specification.where((root, query, cb) -> cb.conjunction());

        // FIX: Bỏ keyword search vì Setting không có field text nào đáng để search
        // Hoặc nếu cần, chỉ search theo settingId (convert sang string)
        if (keyword != null && !keyword.isBlank()) {
            try {
                Integer searchId = Integer.parseInt(keyword.trim());
                spec = spec.and((root, query, cb) ->
                        cb.equal(root.get("settingId"), searchId));
            } catch (NumberFormatException e) {
                // Nếu không phải số thì bỏ qua
            }
        }

        // FIX: Thêm filter theo baseFee
        if (baseFee != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.get("baseFee"), baseFee));
        }

        // FIX: Thêm filter theo basePeriodDays
        if (basePeriodDays != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.get("basePeriodDays"), basePeriodDays));
        }

        // FIX: Thêm filter theo extraFeePerDay
        if (extraFeePerDay != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.get("extraFeePerDay"), extraFeePerDay));
        }

        // FIX: Thêm filter theo returnDeadline
        if (returnDeadline != null) {
            spec = spec.and((root, query, cb) ->
                    cb.equal(root.get("returnDeadline"), returnDeadline));
        }

        // Filter theo ngày - ĐÚNG RỒI
        if (startDate != null) {
            spec = spec.and((root, query, cb) ->
                    cb.greaterThanOrEqualTo(root.get("effectiveDate"), startDate.atStartOfDay()));
        }

        if (endDate != null) {
            spec = spec.and((root, query, cb) ->
                    cb.lessThanOrEqualTo(root.get("effectiveDate"), endDate.atTime(23, 59, 59)));
        }

        Page<Setting> settings = settingRepository.findAll(spec, pageable);

        List<SettingResponse> responses = settings.getContent().stream()
                .map(settingMapper::toSettingResponse)
                .toList();

        return new PageImpl<>(responses, pageable, settings.getTotalElements());
    }

    @Override
    public SettingResponse getLatestSetting() {
        Setting setting = settingRepository.findTopByOrderByEffectiveDateDesc()
                .orElseThrow(() -> new AppException(ErrorCode.NO_SETTING_FOUND));
        return settingMapper.toSettingResponse(setting);
    }
}

