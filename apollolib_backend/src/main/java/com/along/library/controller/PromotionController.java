package com.along.library.controller;

import com.along.library.dto.request.PromotionRequest;
import com.along.library.dto.request.PromotionValidateRequest;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.PromotionResponse;
import com.along.library.entity.promotion.Promotion;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.PromotionRepository;
import com.along.library.service.PromotionService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/promotions")
@RequiredArgsConstructor
public class PromotionController {
    private final PromotionService promotionService;
    private final PromotionRepository promotionRepository;

    @PostMapping
    public ResponseEntity<PromotionResponse> create(@RequestBody PromotionRequest request) {
        return ResponseEntity.ok(promotionService.createPromotion(request));
    }

    @PutMapping("/{promotionId}")
    public ResponseEntity<PromotionResponse> update(@PathVariable Integer promotionId, @RequestBody PromotionRequest request) {
        return ResponseEntity.ok(promotionService.updatePromotion(promotionId, request));
    }

    @DeleteMapping("/{promotionId}")
    public ResponseEntity<Void> delete(@PathVariable Integer promotionId) {
        promotionService.delete(promotionId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{promotionId}")
    public ResponseEntity<PromotionResponse> getById(@PathVariable Integer promotionId) {
        return ResponseEntity.ok(promotionService.getById(promotionId));
    }

    @GetMapping
    public ResponseEntity<Page<PromotionResponse>> getPromotions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(promotionService.getAll(page, size));
    }

    @PutMapping("/validate")
    public ApiResponse<PromotionResponse> validatePromotion(@RequestBody PromotionValidateRequest request) {

        promotionService.validatePromotion(request.getCode(), request.getType());

        Promotion promotion = promotionRepository.findByCode(request.getCode())
                .orElseThrow(() -> new AppException(ErrorCode.PROMOTION_NOT_FOUND));

        PromotionResponse response = PromotionResponse.builder()
                .promotionId(promotion.getPromotionId())
                .code(promotion.getCode())
                .discountPercent(promotion.getDiscountPercent())
                .type(promotion.getType())
                .description(promotion.getDescription())
                .startDate(promotion.getStartDate())
                .endDate(promotion.getEndDate())
                .status(promotion.getStatus())
                .quantity(promotion.getQuantity())
                .usedQuantity(promotion.getUsedQuantity())
                .build();

        return ApiResponse.<PromotionResponse>builder()
                .code(1000)
                .message("Áp dụng mã thành công")
                .result(response)
                .build();
    }
    @GetMapping("/active/borrow")
    public ApiResponse<List<PromotionResponse>> getActiveBorrowPromotions() {
        return ApiResponse.<List<PromotionResponse>>builder()
                .result(promotionService.getActiveBorrowPromotions())
                .message("Lấy danh sách promotion borrow đang active thành công!")
                .build();
    }
    @GetMapping("/active/buy")
    public ApiResponse<List<PromotionResponse>> getActiveBuyPromotions() {
        return ApiResponse.<List<PromotionResponse>>builder()
                .result(promotionService.getActiveBuyPromotions())
                .message("Lấy danh sách promotion buy đang active thành công!")
                .build();
    }


}
