package com.along.library.controller;

import com.along.library.dto.request.ReviewCreateRequest;
import com.along.library.dto.request.ReviewUpdateRequest;
import com.along.library.dto.response.BookReviewResponse;
import com.along.library.dto.response.MyReviewResponse;
import com.along.library.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    // ================== PUBLIC ==================

    @GetMapping("/book/{bookId}")
    public Page<BookReviewResponse> getBookReviews(
            @PathVariable Integer bookId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return reviewService.getReviewsByBook(bookId, page, size);
    }

    @Operation(summary = "Lấy tất cả đánh giá của một cuốn sách (bao gồm cả ẩn và hiện)")
    @GetMapping("/books/{bookId}/reviews")
    public Page<BookReviewResponse> getReviewsByBook(
            @PathVariable Integer bookId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size
    ) {
        return reviewService.getAllByBookId(bookId, page, size);
    }


    // ================== READER ==================

    private Integer getAccountId(Authentication authentication) {
        Jwt jwt = (Jwt) authentication.getPrincipal();
        // Neu claim accountId ten khac, sua o day
        Object claim = jwt.getClaim("accountId");
        if (claim == null) {
            throw new IllegalStateException("accountId claim is missing in JWT");
        }

        if (claim instanceof Integer) {
            return (Integer) claim;
        }

        if (claim instanceof Long) {
            return ((Long) claim).intValue();
        }

        if (claim instanceof Number) {
            return ((Number) claim).intValue();
        }

        if (claim instanceof String) {
            String s = (String) claim;
            try {
                return Integer.valueOf(s);
            } catch (NumberFormatException ignored) {
                try {
                    return (int) Long.parseLong(s);
                } catch (NumberFormatException ex) {
                    throw new IllegalStateException("Invalid accountId claim format: " + s);
                }
            }
        }

        throw new IllegalStateException("Unsupported accountId claim type: " + claim.getClass());
    }

    @GetMapping("/my/{bookId}")
    @PreAuthorize("isAuthenticated()")
    public MyReviewResponse getMyReview(
            @PathVariable Integer bookId,
            Authentication authentication
    ) {
        Integer accountId = getAccountId(authentication);
        return reviewService.getMyReview(bookId, accountId);
    }

    @GetMapping("/can-review")
    @PreAuthorize("isAuthenticated()")
    public boolean canReview(
            @RequestParam Integer bookId,
            Authentication authentication
    ) {
        Integer accountId = getAccountId(authentication);
        return reviewService.canReview(bookId, accountId);
    }

    @PostMapping("/create")
    @PreAuthorize("isAuthenticated()")
    public MyReviewResponse createReview(
            @Valid @RequestBody ReviewCreateRequest request,
            Authentication authentication
    ) {
        Integer accountId = getAccountId(authentication);
        return reviewService.createReview(accountId, request);
    }

    @PutMapping("/update")
    @PreAuthorize("isAuthenticated()")
    public MyReviewResponse updateReview(
            @Valid @RequestBody ReviewUpdateRequest request,
            Authentication authentication
    ) {
        Integer accountId = getAccountId(authentication);
        return reviewService.updateMyReview(accountId, request);
    }

}
