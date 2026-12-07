package com.along.library.service;

import com.along.library.dto.request.PromotionRequest;
import com.along.library.dto.response.PromotionResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface PromotionService {
    PromotionResponse createPromotion(PromotionRequest promotionRequest);
    PromotionResponse updatePromotion(Integer promotionId, PromotionRequest promotionRequest);
    void delete(Integer promotionId);
    PromotionResponse getById(Integer promotionId);
    List<PromotionResponse> getAll();
    Page<PromotionResponse> getAll(int page, int size);
    boolean validatePromotion(String code, String type);
    List<PromotionResponse> getActiveBorrowPromotions();
    List<PromotionResponse> getActiveBuyPromotions();

}
