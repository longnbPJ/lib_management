package com.along.library.controller;

import com.along.library.dto.request.ReviewReportRequest;
import com.along.library.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/review-report")
@RequiredArgsConstructor
public class ReviewReportController {

    private final ReviewService reviewService;
    @Operation(summary = "Report a review")
    @PreAuthorize("isAuthenticated()")
    @PostMapping
    public void reportReview(@RequestBody ReviewReportRequest request) {
        reviewService.reportReview(request);
    }
}
