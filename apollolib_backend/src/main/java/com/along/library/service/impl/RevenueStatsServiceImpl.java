package com.along.library.service.impl;

import com.along.library.dto.response.RevenueMonthlyResponse;
import com.along.library.dto.response.RevenueStatsResponse;
import com.along.library.repository.RevenueStatsRepository;
import com.along.library.service.RevenueStatsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@RequiredArgsConstructor
@Service
public class RevenueStatsServiceImpl implements RevenueStatsService {
    private final RevenueStatsRepository revenueStatsRepository;


    @Override
    public RevenueStatsResponse getRevenueStats(int year) {

        List<Object[]> raw = revenueStatsRepository.getRevenueByYear(year);

        List<RevenueMonthlyResponse> months = new ArrayList<>();

        for (Object[] row : raw) {
            int month = ((Number) row[0]).intValue();
            long totalRevenue = row[1] != null ? ((Number) row[1]).longValue() : 0L;
            long totalOrders  = row[2] != null ? ((Number) row[2]).longValue() : 0L;

            months.add(RevenueMonthlyResponse.builder()
                    .month(month)
                    .totalRevenue(totalRevenue)
                    .totalOrders(totalOrders)
                    .build());
        }

        return RevenueStatsResponse.builder()
                .year(year)
                .months(months)
                .build();
    }
}
