package com.along.library.service;

import com.along.library.dto.request.OnlineOrderBuyRequest;
import com.along.library.dto.response.OnlineOrderResponse;
import com.along.library.entity.order.BorrowOrder;
import jakarta.servlet.http.HttpServletRequest;

public interface OnlineBuyOrderService {

    OnlineOrderResponse createOnlineBuyOrder(OnlineOrderBuyRequest req);

    OnlineOrderResponse createOnlineBuyOrderWithPayment(
            OnlineOrderBuyRequest req,
            HttpServletRequest httpRequest);
    BorrowOrder approveBuyOrder(Integer orderId);
}
