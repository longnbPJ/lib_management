package com.along.library.dto.request;

import com.along.library.entity.promotion.PromotionStatus;
import com.along.library.entity.promotion.PromotionType;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@AllArgsConstructor
@NoArgsConstructor
@Data
public class PromotionRequest {
    private String code;
    private String description;

    @DecimalMin(value = "1", inclusive = true)
    @DecimalMax(value = "30", inclusive = true)
    private BigDecimal discountPercent;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private PromotionStatus status;
    private PromotionType type;
    private Integer quantity;
    private Integer usedQuantity;
}
