package com.along.library.service;

import com.along.library.dto.request.payment.CreatePaymentRequest;
import com.along.library.dto.response.payment.PaymentResponse;
import com.along.library.dto.response.payment.VnpayCreateResponse;
import com.along.library.dto.response.payment.VnpayIpnResponse;
import com.along.library.dto.response.payment.VnpayReturnResponse;
import com.along.library.dto.response.payment.*;
import jakarta.servlet.http.HttpServletRequest;

import java.util.List;
import java.util.Map;

public interface VnpayService {
    VnpayCreateResponse createPayment(CreatePaymentRequest request, HttpServletRequest httpRequest);
    VnpayReturnResponse processReturnUrl(Map<String, String> params);
    VnpayIpnResponse processIpn(Map<String, String> params);
    PaymentResponse queryTransaction(String vnpTxnRef);
    PaymentResponse getPaymentById(Integer paymentId);
    List<PaymentResponse> getPaymentsByOrderId(Integer orderId);
}