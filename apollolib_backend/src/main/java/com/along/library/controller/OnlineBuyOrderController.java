package com.along.library.controller;

import com.along.library.dto.request.OnlineOrderBuyRequest;
import com.along.library.dto.response.OnlineOrderResponse;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.service.OnlineBuyOrderService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/online-buy")
@RequiredArgsConstructor
public class OnlineBuyOrderController {

    private final OnlineBuyOrderService onlineBuyOrderService;

    // ================================================
    // 1. TẠO ĐƠN MUA – COD
    // ================================================
    @PostMapping("/cod")
    public ResponseEntity<OnlineOrderResponse> createBuyOrderCOD(
            @RequestBody OnlineOrderBuyRequest req) {

        OnlineOrderResponse res = onlineBuyOrderService.createOnlineBuyOrder(req);
        return ResponseEntity.ok(res);
    }

    // ================================================
    // 2. TẠO ĐƠN MUA – VNPAY
    // ================================================
    @PostMapping("/vnpay")
    public ResponseEntity<OnlineOrderResponse> createBuyOrderVnpay(
            @RequestBody OnlineOrderBuyRequest req,
            HttpServletRequest httpRequest) {

        OnlineOrderResponse res =
                onlineBuyOrderService.createOnlineBuyOrderWithPayment(req, httpRequest);

        return ResponseEntity.ok(res);
    }

    // ================================================
    // 3. APPROVE ĐƠN MUA – GỌI GHN
    // ================================================
    @PutMapping("/approve/{orderId}")
    public ResponseEntity<BorrowOrder> approveBuyOrder(
            @PathVariable Integer orderId) {

        BorrowOrder order = onlineBuyOrderService.approveBuyOrder(orderId);
        return ResponseEntity.ok(order);
    }
}
