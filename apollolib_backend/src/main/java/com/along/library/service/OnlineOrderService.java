package com.along.library.service;

import com.along.library.dto.request.OnlineOrderRequest;
import com.along.library.dto.response.OnlineOrderResponse;
import com.along.library.entity.order.BorrowOrder;
import jakarta.servlet.http.HttpServletRequest;

public interface OnlineOrderService {
    OnlineOrderResponse createOnlineOrder(OnlineOrderRequest req);
    OnlineOrderResponse createOnlineOrderWithPayment(
            OnlineOrderRequest req,
            HttpServletRequest httpRequest);
    BorrowOrder approveOrder(Integer orderId);
    void cancelOrder(Integer orderId);

}
