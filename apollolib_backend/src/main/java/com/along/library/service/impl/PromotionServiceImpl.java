package com.along.library.service.impl;

import com.along.library.dto.request.PromotionRequest;
import com.along.library.dto.response.PromotionResponse;
import com.along.library.entity.promotion.Promotion;
import com.along.library.entity.promotion.PromotionStatus;
import com.along.library.entity.promotion.PromotionType;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.exception.PromotionNotFoundException;
import com.along.library.mapper.PromotionMapper;
import com.along.library.repository.PromotionRepository;
import com.along.library.util.NtpTimeService;
import com.along.library.service.PromotionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class PromotionServiceImpl implements PromotionService {

    private final PromotionRepository repo;
    private final PromotionMapper map;
    private final PromotionRepository promotionRepository;
    private final NtpTimeService ntpTimeService;

    // ============================================
    // AUTO UPDATE TRẠNG THÁI TỪ startDate & endDate
    // ============================================
    private boolean autoUpdateStatus(Promotion promotion) {
        LocalDateTime now = ntpTimeService.now();
        PromotionStatus oldStatus = promotion.getStatus();
        PromotionStatus newStatus = oldStatus;

        // Chỉ ép expired, còn lại active/inactive để admin tự set
        if (promotion.getEndDate().isBefore(now)) {
            newStatus = PromotionStatus.expired;
        }

        if (newStatus != oldStatus) {
            promotion.setStatus(newStatus);
            repo.save(promotion);
            return true;
        }
        return false;
    }


    private void updateExpiredPromotions() {
        List<Promotion> all = repo.findAll();
        all.forEach(this::autoUpdateStatus);
    }

    // ============================================
    // CRUD NGUYÊN BẢN
    // ============================================

    @Override
    public PromotionResponse createPromotion(PromotionRequest request) {
        if (repo.existsByCode(request.getCode())) {
            throw new RuntimeException("Promotion code already exists");
        }

        Promotion promotion = map.toPromotion(request);
        promotion.setUsedQuantity(0);

        autoUpdateStatus(promotion);

        return map.toPromotionResponse(repo.save(promotion));
    }

    @Override
    public PromotionResponse updatePromotion(Integer promotionId, PromotionRequest request) {
        Promotion promotion = repo.findById(promotionId)
                .orElseThrow(() -> new PromotionNotFoundException("Promotion not found"));

        if (request.getStatus() != null) {
            promotion.setStatus(request.getStatus());
        }

        if (request.getQuantity() != null) {
            if (request.getQuantity() < promotion.getUsedQuantity()) {
                throw new AppException(ErrorCode.PROMOTION_OUT_OF_STOCK); // tạo thêm error riêng nếu muốn
            }
            promotion.setQuantity(request.getQuantity());
        }

        autoUpdateStatus(promotion);

        return map.toPromotionResponse(repo.save(promotion));
    }


    @Override
    public void delete(Integer promotionId) {
        if (!repo.existsById(promotionId)) {
            throw new PromotionNotFoundException("Promotion not found");
        }
        repo.deleteById(promotionId);
    }

    @Override
    public PromotionResponse getById(Integer promotionId) {
        Promotion promotion = repo.findById(promotionId)
                .orElseThrow(() -> new PromotionNotFoundException("Promotion not found"));

        autoUpdateStatus(promotion);

        return map.toPromotionResponse(promotion);
    }

    @Override
    public List<PromotionResponse> getAll() {
        updateExpiredPromotions();

        return repo.findAll()
                .stream()
                .map(map::toPromotionResponse)
                .toList();
    }

    @Override
    public Page<PromotionResponse> getAll(int page, int size) {
        updateExpiredPromotions();

        Pageable pageable = PageRequest.of(page, size, Sort.by("startDate").descending());
        Page<Promotion> promotionPage = repo.findAll(pageable);

        return promotionPage.map(map::toPromotionResponse);
    }

    @Override
    public boolean validatePromotion(String code, String type) {
        Promotion promotion = promotionRepository.findByCode(code)
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));

        autoUpdateStatus(promotion);

        LocalDateTime now = ntpTimeService.now();

        if (promotion.getStartDate().isAfter(now) || promotion.getEndDate().isBefore(now)) {
            throw new AppException(ErrorCode.PROMOTION_EXPIRED);
        }

        if (!promotion.getStatus().equals(PromotionStatus.active)) {
            throw new AppException(ErrorCode.PROMOTION_INACTIVE);
        }

        if (promotion.getUsedQuantity() >= promotion.getQuantity()) {
            throw new AppException(ErrorCode.PROMOTION_OUT_OF_STOCK);
        }

        if (!promotion.getType().name().equalsIgnoreCase(type)) {
            throw new AppException(ErrorCode.INVALID_PROMOTION_TYPE);
        }

        return true;
    }

    @Override
    public List<PromotionResponse> getActiveBorrowPromotions() {
        updateExpiredPromotions();

        List<Promotion> promotions = promotionRepository.findActiveAvailablePromotions(
                PromotionStatus.active,
                PromotionType.borrow
        );

        return map.toPromotionResponseList(promotions);
    }

    @Override
    public List<PromotionResponse> getActiveBuyPromotions() {
        updateExpiredPromotions();

        List<Promotion> promotions = promotionRepository.findActiveAvailablePromotions(
                PromotionStatus.active,
                PromotionType.sale
        );

        return map.toPromotionResponseList(promotions);
    }
}
