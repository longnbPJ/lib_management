package com.along.library.controller;

import com.along.library.dto.request.CartDeleteGroupRequest;
import com.along.library.dto.request.CartRequest;
import com.along.library.dto.response.CartResponse;
import com.along.library.dto.response.ApiResponse;
import com.along.library.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping("/add")
    public ResponseEntity<?> addToCart(@RequestBody CartRequest request) {
        cartService.addToCart(request);
        return ResponseEntity.ok("Added successfully");
    }

    @GetMapping("/{accountId}")
    public ApiResponse<CartResponse> getCartByUser(@PathVariable int accountId) {
        return ApiResponse.<CartResponse>builder()
                .result(cartService.getCartByAccount(accountId))
                .message("Lấy giỏ hàng thành công!")
                .build();
    }

    @DeleteMapping("/removeAll")
    public ApiResponse<Void> removeAll(@RequestBody CartDeleteGroupRequest request) {
        cartService.removeAllFromCart(request.getAccountId(), request.getBookId(), request.getCondition());
        return ApiResponse.<Void>builder()
                .message("Đã xóa sách khỏi giỏ hàng!")
                .build();
    }
    @DeleteMapping("/clear/{accountId}")
    public ResponseEntity<ApiResponse<String>> clearCart(@PathVariable int accountId) {
        cartService.clearCart(accountId);
        return ResponseEntity.ok(
                ApiResponse.<String>builder()
                        .result("Đã xóa toàn bộ giỏ hàng thành công!") // trả về message cụ thể
                        .message("Thành công")
                        .build()
        );
    }
    @GetMapping("/guest/check-copy")
    public ResponseEntity<?> getFirstAvailableCopyForGuest(
            @RequestParam Integer bookId,
            @RequestParam BigDecimal condition,
            @RequestParam(required = false) List<Integer> excludeIds
    ) {
        Map<String, Object> result = cartService.getFirstAvailableCopyForGuest(bookId, condition, excludeIds);
        return ResponseEntity.ok(result);
    }


}
