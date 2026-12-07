package com.along.library.dto.response;

import com.along.library.entity.promotion.PromotionStatus;
import com.along.library.entity.promotion.PromotionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
@AllArgsConstructor
@NoArgsConstructor
@Data
@Builder
public class PromotionResponse {
    private Integer promotionId;
    private String code;
    private String description;
    private BigDecimal discountPercent;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private PromotionStatus status;
    private PromotionType type;
    private Integer quantity;
    private Integer usedQuantity;
}
