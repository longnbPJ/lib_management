package com.along.library.controller;


import com.along.library.dto.request.ConditionRequest;
import com.along.library.dto.response.BorrowOrderResponse;
import com.along.library.dto.response.RefundPaymentResponse;
import com.along.library.entity.payment.PaymentMethod;
import com.along.library.service.BorrowRequestService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;
import com.along.library.dto.response.ApiResponse;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/librarian/borrow-request")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class BorrowRequestController {
    BorrowRequestService borrowRequestService;
    @GetMapping()
    public ApiResponse<Page<BorrowOrderResponse>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String statuses
    ) {
        Page<BorrowOrderResponse> result =
                borrowRequestService.getAll(page, size, keyword,statuses);

        return ApiResponse.success(result);
    }
    @GetMapping("/{orderId}")
    public ApiResponse<BorrowOrderResponse> getOne(@PathVariable Integer orderId) {
        BorrowOrderResponse response = borrowRequestService.getOne(orderId);
        return ApiResponse.success(response);
    }

    @PutMapping("/{orderId}")
    public ApiResponse<BorrowOrderResponse> updateStatus(
            @PathVariable Integer orderId,
            @RequestParam String status,
            @RequestParam(required = false) BigDecimal condition
    ) {
        BorrowOrderResponse response =
                borrowRequestService.update(orderId, status, condition);

        return ApiResponse.success(response);
    }

    @PutMapping("/{orderId}/detail/{copyId}")
    public ApiResponse<String> updateCopyCondition(
            @PathVariable Integer orderId,
            @PathVariable Integer copyId,
            @RequestBody ConditionRequest request
    ) {
        borrowRequestService.updateCopyCondition(orderId, copyId, request.getCondition());
        return ApiResponse.success("Updated");
    }
    @GetMapping("/{orderId}/refund")
    public ApiResponse<RefundPaymentResponse> getRefundInfo(@PathVariable Integer orderId) {
        RefundPaymentResponse refundPayment = borrowRequestService.getPendingRefund(orderId);
        return ApiResponse.success(refundPayment);
    }

    @PostMapping("/{orderId}/refund/confirm")
    public ApiResponse<RefundPaymentResponse> confirmRefund(
            @PathVariable Integer orderId,
            @RequestParam("method") PaymentMethod method
    ) {
        RefundPaymentResponse refundPayment = borrowRequestService.confirmRefund(orderId, method);
        return ApiResponse.success(refundPayment);
    }
}
