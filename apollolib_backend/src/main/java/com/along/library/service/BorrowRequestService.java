package com.along.library.service;

import com.along.library.dto.response.BorrowOrderResponse;
import com.along.library.dto.response.RefundPaymentResponse;
import com.along.library.entity.payment.PaymentMethod;
import org.springframework.data.domain.Page;

import java.math.BigDecimal;


public interface BorrowRequestService {
    Page<BorrowOrderResponse> getAll(int page, int size, String keyword, String statuses);
    BorrowOrderResponse update(Integer orderId, String statusText, BigDecimal condition) ;
    BorrowOrderResponse getOne(Integer orderId);
    void  updateCopyCondition(Integer orderId, Integer copyId, BigDecimal condition);
    RefundPaymentResponse getPendingRefund(Integer orderId);

    RefundPaymentResponse confirmRefund(Integer orderId, PaymentMethod method);

}