package com.along.library.service;

import com.along.library.dto.response.RevenueStatsResponse;

public interface RevenueStatsService {
    RevenueStatsResponse getRevenueStats(int year);
}
