package com.along.library.dto.response;

import java.util.List;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevenueStatsResponse {
    private int year;
    private List<RevenueMonthlyResponse> months;
}
