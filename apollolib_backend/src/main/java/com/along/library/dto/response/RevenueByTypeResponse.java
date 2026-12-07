package com.along.library.dto.response;

import java.math.BigDecimal;
import lombok.*;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevenueByTypeResponse {
    private String type;              // fee, fine, lostbook, topup
    private BigDecimal totalAmount;
}
