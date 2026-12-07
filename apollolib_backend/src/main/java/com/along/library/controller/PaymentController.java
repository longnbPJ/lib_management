package com.along.library.controller;

import com.along.library.dto.request.payment.CreatePaymentRequest;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.payment.PaymentResponse;
import com.along.library.dto.response.payment.VnpayCreateResponse;
import com.along.library.dto.response.payment.VnpayIpnResponse;
import com.along.library.dto.response.payment.VnpayReturnResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.service.PaymentService;
import com.along.library.service.VnpayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Payment", description = "API quản lý thanh toán VNPay")
public class PaymentController {

    private final VnpayService vnpayService;
    private final BorrowOrderRepository borrowOrderRepository;
    private final PaymentService paymentService;
    private final AccountRepository accountRepository;

    @NonFinal
    @Value("${app.frontend.base-url}")
    private String frontendBaseUrl;

    @PostMapping("/vnpay/create")
    @Operation(summary = "Tạo link thanh toán VNPay")
    public ApiResponse<VnpayCreateResponse> createVnpayPayment(
            @Valid @RequestBody CreatePaymentRequest request,
            HttpServletRequest httpRequest) {

        VnpayCreateResponse response = vnpayService.createPayment(request, httpRequest);
        return ApiResponse.success(response);
    }

    @GetMapping("/vnpay/return")
    public void vnpayReturn(HttpServletRequest request, HttpServletResponse response) throws IOException {
        Map<String, String> params = extractParams(request);

        VnpayReturnResponse result = vnpayService.processReturnUrl(params);
        Integer orderId = result.getOrderId();

        String frontendUrl = frontendBaseUrl + "/payment/result";
        String source = "reader";

        String flow = params.getOrDefault("flow", "online");

        if (orderId != null) {
            BorrowOrder order = borrowOrderRepository.findById(orderId).orElse(null);
            if (order != null
                    && order.getCreatedBy() != null
                    && order.getCreatedBy().getRole() != null
                    && "librarian".equalsIgnoreCase(order.getCreatedBy().getRole().getRoleName())) {
                source = "librarian";
            }
        }

        String redirectUrl = String.format(
                "%s?success=%s&vnp_TxnRef=%s&vnp_ResponseCode=%s&message=%s&orderId=%s&source=%s&flow=%s",
                frontendUrl,
                result.isSuccess(),
                result.getVnpTxnRef(),
                result.getVnpResponseCode(),
                java.net.URLEncoder.encode(result.getMessage(), "UTF-8"),
                orderId != null ? orderId : "",
                source,
                flow
        );

        response.sendRedirect(redirectUrl);
    }

    @GetMapping("/vnpay/return/json")
    @Operation(summary = "VNPay Return URL callback - JSON response")
    public ApiResponse<VnpayReturnResponse> vnpayReturnJson(HttpServletRequest request) {
        Map<String, String> params = extractParams(request);
        VnpayReturnResponse result = vnpayService.processReturnUrl(params);
        return ApiResponse.success(result);
    }

    @GetMapping("/vnpay/ipn")
    @Operation(summary = "VNPay IPN callback")
    public ResponseEntity<VnpayIpnResponse> vnpayIpn(HttpServletRequest request) {
        Map<String, String> params = extractParams(request);

        VnpayIpnResponse result = vnpayService.processIpn(params);

        // VNPay yêu cầu trả về JSON với RspCode và Message
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{paymentId}")
    @Operation(summary = "Lấy thông tin payment theo ID")
    public ApiResponse<PaymentResponse> getPaymentById(@PathVariable Integer paymentId) {
        PaymentResponse response = vnpayService.getPaymentById(paymentId);
        return ApiResponse.success(response);
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Lấy danh sách payment theo order ID")
    public ApiResponse<List<PaymentResponse>> getPaymentsByOrderId(@PathVariable Integer orderId) {
        List<PaymentResponse> response = vnpayService.getPaymentsByOrderId(orderId);
        return ApiResponse.success(response);
    }

    @GetMapping("/vnpay/query/{vnpTxnRef}")
    @Operation(summary = "Query trạng thái giao dịch VNPay")
    public ApiResponse<PaymentResponse> queryVnpayTransaction(@PathVariable String vnpTxnRef) {
        PaymentResponse response = vnpayService.queryTransaction(vnpTxnRef);
        return ApiResponse.success(response);
    }

    private Map<String, String> extractParams(HttpServletRequest request) {
        Map<String, String> params = new HashMap<>();
        request.getParameterMap().forEach((key, values) -> {
            if (values != null && values.length > 0) {
                params.put(key, values[0]);
            }
        });
        return params;
    }

    @GetMapping("/my")
    public ResponseEntity<?> getMyPayments(@AuthenticationPrincipal Jwt jwt) {

        // Lấy username từ JWT
        String username = jwt.getSubject();

        // Lấy account từ username → BẮT BUỘC vì JWT không chứa accountId
        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy user"));

        Integer accountId = account.getAccountId();

        try {
            return ResponseEntity.ok(paymentService.getMyPaymentHistory(accountId));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                    "code", 9999,
                    "message", "Lỗi từ PaymentService: " + e.getMessage()
            ));
        }
    }


}