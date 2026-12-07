package com.along.library.controller;

import com.along.library.dto.request.OnlineOrderRequest;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.ApproveOrderResponse;
import com.along.library.dto.response.BorrowOrderCurrentResponse;
import com.along.library.dto.response.OnlineOrderResponse;
import com.along.library.dto.response.*;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.service.BorrowOrderService;
import com.along.library.service.OnlineOrderService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/borrow")
@RequiredArgsConstructor
public class BorrowOrderController {
    private final BorrowOrderService borrowOrderService;
    private final OnlineOrderService onlineOrderService;
    @GetMapping("/current-orders")
    public ResponseEntity<List<BorrowOrderCurrentResponse>> getCurrentOrders(
            @RequestParam Integer accountId
    ) {
        return ResponseEntity.ok(borrowOrderService.getCurrentBorrowOrders(accountId));
    }
    @PostMapping("/online")
    public ResponseEntity<?> createOnlineOrder(@RequestBody OnlineOrderRequest req) {
        return ResponseEntity.ok(onlineOrderService.createOnlineOrder(req));
    }
    @PostMapping("/online/with-payment")
    public ResponseEntity<?> createOnlineOrderWithPayment(
            @RequestBody OnlineOrderRequest req,
            HttpServletRequest httpRequest) {

        OnlineOrderResponse res =
                onlineOrderService.createOnlineOrderWithPayment(req, httpRequest);

        return ResponseEntity.ok(res);
    }
    @PutMapping("/online/{orderId}/approve")
    public ResponseEntity<?> approveOnlineOrder(@PathVariable Integer orderId) {

        BorrowOrder order = onlineOrderService.approveOrder(orderId);

        ApproveOrderResponse res = new ApproveOrderResponse(
                order.getOrderId(),
                order.getGhnOrderCode(),
                "Duyệt đơn thành công, GHN đã tạo vận đơn."
        );

        return ResponseEntity.ok(ApiResponse.success(res));
    }
    @PostMapping("/cancel/{orderId}")
    public ResponseEntity<?> cancelBorrowOrder(@PathVariable Integer orderId) {
        onlineOrderService.cancelOrder(orderId);
        return ResponseEntity.ok("Đã hủy đơn thành công");
    }


}
