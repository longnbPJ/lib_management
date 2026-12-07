package com.along.library.service;

import com.along.library.dto.request.CartRequest;
import com.along.library.dto.response.CartResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public interface CartService {
    void addToCart(CartRequest req);
    CartResponse getCartByAccount(Integer accountId);
    void removeAllFromCart(Integer accountId, Integer bookId, BigDecimal condition);
    void clearCart(Integer accountId);
    Map<String, Object> getFirstAvailableCopyForGuest(Integer bookId, BigDecimal condition, List<Integer> excludeIds);
}
