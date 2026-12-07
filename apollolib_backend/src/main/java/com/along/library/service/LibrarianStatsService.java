package com.along.library.service;

import com.along.library.dto.response.LibrarianStatsResponse;
import com.along.library.util.TimeRange;

public interface LibrarianStatsService {
    LibrarianStatsResponse getStats(TimeRange range);
}
