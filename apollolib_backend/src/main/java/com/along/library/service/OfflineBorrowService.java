package com.along.library.service;

import com.along.library.dto.request.OfflineOrderRequest;
import com.along.library.dto.response.OfflineOrderResponse;
import jakarta.servlet.http.HttpServletRequest;

public interface OfflineBorrowService {
    OfflineOrderResponse createOfflineBorrowOrder(OfflineOrderRequest req);

    OfflineOrderResponse createOfflineOrderWithPayment(
            OfflineOrderRequest req,
            HttpServletRequest httpRequest
    );

    OfflineOrderResponse getOfflineOrderDetail(Integer orderId);
}