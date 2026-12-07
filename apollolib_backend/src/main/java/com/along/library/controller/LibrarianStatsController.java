package com.along.library.controller;

import com.along.library.dto.response.LibrarianStatsResponse;
import com.along.library.dto.response.RevenueStatsResponse;
import com.along.library.service.LibrarianStatsService;
import com.along.library.service.RevenueStatsService;
import com.along.library.util.TimeRange;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/librarian/stats")
@RequiredArgsConstructor
public class LibrarianStatsController {

    private final LibrarianStatsService librarianStatsService;
    private final RevenueStatsService revenueStatsService;

    @GetMapping
    public LibrarianStatsResponse getStats(
            @RequestParam(name = "range", defaultValue = "LAST_7_DAYS") TimeRange range
    ) {
        return librarianStatsService.getStats(range);
    }

    @GetMapping("/revenue")
    public RevenueStatsResponse getRevenueStats(
            @RequestParam(name = "year") int year
    ) {
        return revenueStatsService.getRevenueStats(year);
    }
}
