package com.along.library.service;

import com.along.library.dto.request.WishListRequest;
import com.along.library.dto.response.WishListResponse;

import java.util.List;

public interface WishListService {
    List<WishListResponse> getWishlistByAccount(Integer accountId);

    WishListResponse addToWishlist(WishListRequest request);

    void removeFromWishlist(Integer accountId, Integer bookId);
}
