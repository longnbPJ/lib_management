package com.along.library.service;

import com.along.library.dto.response.PaymentHistoryResponse;

import java.util.List;

public interface PaymentService {
    List<PaymentHistoryResponse> getMyPaymentHistory(Integer accountId);
}
