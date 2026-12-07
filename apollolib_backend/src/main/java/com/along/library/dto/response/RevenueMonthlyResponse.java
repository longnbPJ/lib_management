package com.along.library.dto.response;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevenueMonthlyResponse {
    private int month;
    private long totalRevenue;
    private long totalOrders;
}
