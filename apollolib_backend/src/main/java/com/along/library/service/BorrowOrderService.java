package com.along.library.service;

import com.along.library.dto.response.BorrowOrderCurrentResponse;
import com.along.library.entity.order.BorrowOrder;

import java.util.List;

public interface BorrowOrderService {
    List<BorrowOrderCurrentResponse> getCurrentBorrowOrders(Integer accountId);
    void handleGhnStatus(BorrowOrder order, String ghnStatus);
}
