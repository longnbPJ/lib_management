package com.along.library.controller;

import com.along.library.dto.request.WishListRequest;
import com.along.library.dto.response.WishListResponse;
import com.along.library.service.WishListService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishListController {
    private final WishListService wishListService;

    @GetMapping("/{accountId}")
    public ResponseEntity<List<WishListResponse>> getWishlistByAccount(@PathVariable Integer accountId) {
        List<WishListResponse> wishlist = wishListService.getWishlistByAccount(accountId);
        return ResponseEntity.ok(wishlist);
    }

    @PostMapping
    public ResponseEntity<WishListResponse> addToWishlist(@RequestBody WishListRequest request) {
        WishListResponse response = wishListService.addToWishlist(request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{accountId}/{bookId}")
    public ResponseEntity<Void> removeFromWishlist(
            @PathVariable Integer accountId,
            @PathVariable Integer bookId) {
        wishListService.removeFromWishlist(accountId, bookId);
        return ResponseEntity.noContent().build();
    }
}
