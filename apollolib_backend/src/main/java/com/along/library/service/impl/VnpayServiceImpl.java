package com.along.library.service.impl;

import com.along.library.configuration.VnpayConfig;
import com.along.library.dto.request.payment.CreatePaymentRequest;
import com.along.library.dto.response.payment.PaymentResponse;
import com.along.library.dto.response.payment.VnpayCreateResponse;
import com.along.library.dto.response.payment.VnpayIpnResponse;
import com.along.library.dto.response.payment.VnpayReturnResponse;
import com.along.library.entity.payment.*;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.repository.PaymentLogRepository;
import com.along.library.repository.PaymentRepository;
import com.along.library.repository.VnpayTransactionRepository;
import com.along.library.dto.response.payment.*;
import com.along.library.entity.account.Account;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderDeliveryMethod;
import com.along.library.entity.payment.*;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.*;
import com.along.library.service.ReservedOrderService;
import com.along.library.service.VnpayService;
import com.along.library.util.NtpTimeService;
import com.along.library.util.VnpayUtil;
import jakarta.servlet.http.HttpServletRequest;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class VnpayServiceImpl implements VnpayService {

    VnpayConfig vnpayConfig;
    PaymentRepository paymentRepository;
    VnpayTransactionRepository vnpayTransactionRepository;
    PaymentLogRepository paymentLogRepository;
    BorrowOrderRepository borrowOrderRepository;
    ReservedOrderService reservedOrderService;
    NtpTimeService ntpTimeService;

    @Override
    @Transactional
    public VnpayCreateResponse createPayment(CreatePaymentRequest request, HttpServletRequest httpRequest) {
        BorrowOrder order = borrowOrderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        String vnpTxnRef = VnpayUtil.generateTxnRef();
        LocalDateTime createDate = ntpTimeService.now();
        LocalDateTime expireDate = createDate.plusMinutes(vnpayConfig.getExpireTime());

        Payment payment = Payment.builder()
                .order(order)
                .amount(request.getAmount())
                .type(request.getType())
                .status(PaymentStatus.pending)
                .paymentMethod(PaymentMethod.vnpay)
                .transactionCode(vnpTxnRef)
                .description(request.getDescription() != null ?
                        request.getDescription() :
                        "Thanh toan don hang #" + order.getOrderId())
                .createdAt(ntpTimeService.now())
                .build();
        payment = paymentRepository.save(payment);

        long vnpAmount = request.getAmount().multiply(BigDecimal.valueOf(100)).longValue();

        Map<String, String> vnpParams = new LinkedHashMap<>();
        vnpParams.put("vnp_Version", vnpayConfig.getVersion());
        vnpParams.put("vnp_Command", vnpayConfig.getCommand());
        vnpParams.put("vnp_TmnCode", vnpayConfig.getTmnCode());
        vnpParams.put("vnp_Amount", String.valueOf(vnpAmount));
        vnpParams.put("vnp_CurrCode", vnpayConfig.getCurrencyCode());

        if (request.getBankCode() != null && !request.getBankCode().isEmpty()) {
            vnpParams.put("vnp_BankCode", request.getBankCode());
        }

        vnpParams.put("vnp_TxnRef", vnpTxnRef);
        vnpParams.put("vnp_OrderInfo", "Thanh toan don hang " + order.getOrderId());
        vnpParams.put("vnp_OrderType", vnpayConfig.getOrderType());
        vnpParams.put("vnp_Locale", request.getLanguage() != null ? request.getLanguage() : vnpayConfig.getLocale());

        String flow =
                order.getBorrowOrderDeliveryMethod() == BorrowOrderDeliveryMethod.pickup
                        ? "offline"
                        : "online";
        String returnUrl = vnpayConfig.getReturnUrl();
        String separator = returnUrl.contains("?") ? "&" : "?";
        returnUrl = returnUrl + separator + "flow=" + flow;

        vnpParams.put("vnp_ReturnUrl", returnUrl);
        vnpParams.put("vnp_IpAddr", VnpayUtil.getIpAddress(httpRequest));
        vnpParams.put("vnp_CreateDate", VnpayUtil.formatDate(createDate));
        vnpParams.put("vnp_ExpireDate", VnpayUtil.formatDate(expireDate));

        String hashData = VnpayUtil.buildHashData(vnpParams);
        String secureHash = VnpayUtil.hmacSHA512(vnpayConfig.getHashSecret(), hashData);

        String queryString = VnpayUtil.buildQueryString(vnpParams);
        String paymentUrl = vnpayConfig.getPayUrl() + "?" + queryString +
                "&vnp_SecureHash=" + secureHash;

        VnpayTransaction vnpayTxn = VnpayTransaction.builder()
                .payment(payment)
                .vnpTxnRef(vnpTxnRef)
                .vnpOrderInfo("Thanh toan don hang " + order.getOrderId())
                .vnpOrderType(vnpayConfig.getOrderType())
                .vnpLocale(request.getLanguage() != null ? request.getLanguage() : vnpayConfig.getLocale())
                .amount(request.getAmount())
                .paymentUrl(paymentUrl)
                .status(VnpayTransactionStatus.pending)
                .expiredAt(expireDate)
                .vnpSecureHash(secureHash)
                .vnpSecureHashType("SHA512")
                .createdAt(LocalDateTime.now())
                .build();
        vnpayTransactionRepository.save(vnpayTxn);

        savePaymentLog(payment, null, PaymentStatus.pending.name(),
                PaymentLogAction.create,
                "Tạo giao dịch VNPay",
                null,
                order.getCreatedBy());

        return VnpayCreateResponse.builder()
                .paymentId(payment.getPaymentId())
                .vnpTxnRef(vnpTxnRef)
                .paymentUrl(paymentUrl)
                .amount(request.getAmount())
                .expiredAt(expireDate)
                .message("Tạo link thanh toán thành công")
                .build();
    }

    @Override
    @Transactional
    public VnpayReturnResponse processReturnUrl(Map<String, String> params) {
        log.info("Processing VNPay return: {}", params);

        String vnpTxnRef = params.get("vnp_TxnRef");
        String vnpResponseCode = params.get("vnp_ResponseCode");
        String vnpTransactionNo = params.get("vnp_TransactionNo");
        String vnpSecureHash = params.get("vnp_SecureHash");
        String vnpAmount = params.get("vnp_Amount");

        if (!VnpayUtil.verifyChecksum(vnpayConfig.getHashSecret(), params, vnpSecureHash)) {
            log.error("Invalid checksum for txnRef: {}", vnpTxnRef);
            return VnpayReturnResponse.builder()
                    .success(false)
                    .vnpTxnRef(vnpTxnRef)
                    .vnpResponseCode("97")
                    .message("Chữ ký không hợp lệ")
                    .build();
        }

        VnpayTransaction vnpayTxn = vnpayTransactionRepository.findByVnpTxnRef(vnpTxnRef).orElse(null);
        if (vnpayTxn == null) {
            log.error("Transaction not found: {}", vnpTxnRef);
            return VnpayReturnResponse.builder()
                    .success(false)
                    .vnpTxnRef(vnpTxnRef)
                    .vnpResponseCode("01")
                    .message("Không tìm thấy giao dịch")
                    .build();
        }

        Payment payment = vnpayTxn.getPayment();
        String oldStatus = payment.getStatus().name();

        vnpayTxn.setVnpTransactionNo(vnpTransactionNo);
        vnpayTxn.setVnpResponseCode(vnpResponseCode);
        vnpayTxn.setVnpTransactionStatus(params.get("vnp_TransactionStatus"));
        vnpayTxn.setVnpBankCode(params.get("vnp_BankCode"));
        vnpayTxn.setVnpBankTranNo(params.get("vnp_BankTranNo"));
        vnpayTxn.setVnpCardType(params.get("vnp_CardType"));
        vnpayTxn.setVnpPayDate(params.get("vnp_PayDate"));
        vnpayTxn.setReturnData(params.toString());
        vnpayTxn.setReturnReceivedAt(LocalDateTime.now());

        boolean success = VnpayUtil.isSuccessResponse(vnpResponseCode);

        BorrowOrder order = payment.getOrder();
        Integer orderId = order != null ? order.getOrderId() : null;

        if (vnpayTxn.getStatus() == VnpayTransactionStatus.expired ||
                vnpayTxn.getStatus() == VnpayTransactionStatus.cancelled) {
            success = false;
        } else if (vnpayTxn.getStatus() == VnpayTransactionStatus.success) {
            success = true;
        } else {
            if (success) {
                vnpayTxn.setStatus(VnpayTransactionStatus.success);
                vnpayTxn.setPaidAt(LocalDateTime.now());

                payment.setStatus(PaymentStatus.success);
                payment.setPaidAt(LocalDateTime.now());

                if (orderId != null) {
                    reservedOrderService.finalizeReservedOrder(orderId);
                }
            } else if (VnpayUtil.isCancelledByUser(vnpResponseCode)) {
                vnpayTxn.setStatus(VnpayTransactionStatus.cancelled);
                payment.setStatus(PaymentStatus.cancelled);

                if (orderId != null) {
                    reservedOrderService.releaseReservedOrder(orderId);
                }
            } else {
                vnpayTxn.setStatus(VnpayTransactionStatus.failed);
                payment.setStatus(PaymentStatus.failed);

                if (orderId != null) {
                    reservedOrderService.releaseReservedOrder(orderId);
                }
            }
        }

        payment.setUpdatedAt(LocalDateTime.now());
        vnpayTransactionRepository.save(vnpayTxn);
        paymentRepository.save(payment);

        savePaymentLog(payment, oldStatus, payment.getStatus().name(),
                PaymentLogAction.return_url,
                VnpayUtil.getResponseMessage(vnpResponseCode),
                params.toString(),
                order != null ? order.getCreatedBy() : null);

        return VnpayReturnResponse.builder()
                .success(success)
                .vnpTxnRef(vnpTxnRef)
                .vnpTransactionNo(vnpTransactionNo)
                .vnpResponseCode(vnpResponseCode)
                .message(VnpayUtil.getResponseMessage(vnpResponseCode))
                .orderId(orderId)
                .amount(vnpAmount != null ? String.valueOf(Long.parseLong(vnpAmount) / 100) : null)
                .build();
    }

    @Override
    @Transactional
    public VnpayIpnResponse processIpn(Map<String, String> params) {
        log.info("Processing VNPay IPN: {}", params);

        String vnpTxnRef = params.get("vnp_TxnRef");
        String vnpSecureHash = params.get("vnp_SecureHash");
        String vnpResponseCode = params.get("vnp_ResponseCode");
        String vnpAmount = params.get("vnp_Amount");
        String vnpTransactionStatus = params.get("vnp_TransactionStatus");

        if (!VnpayUtil.verifyChecksum(vnpayConfig.getHashSecret(), params, vnpSecureHash)) {
            log.error("IPN: Invalid checksum for txnRef: {}", vnpTxnRef);
            return VnpayIpnResponse.builder().rspCode("97").message("Invalid Checksum").build();
        }

        VnpayTransaction vnpayTxn = vnpayTransactionRepository.findByVnpTxnRef(vnpTxnRef).orElse(null);
        if (vnpayTxn == null) {
            log.error("IPN: Transaction not found: {}", vnpTxnRef);
            return VnpayIpnResponse.builder().rspCode("01").message("Order not found").build();
        }

        long expectedAmount = vnpayTxn.getAmount().multiply(BigDecimal.valueOf(100)).longValue();
        long receivedAmount = Long.parseLong(vnpAmount);
        if (expectedAmount != receivedAmount) {
            log.error("IPN: Amount mismatch. Expected: {}, Received: {}", expectedAmount, receivedAmount);
            return VnpayIpnResponse.builder().rspCode("04").message("Invalid Amount").build();
        }

        if (vnpayTxn.getStatus() == VnpayTransactionStatus.success ||
                vnpayTxn.getStatus() == VnpayTransactionStatus.expired ||
                vnpayTxn.getStatus() == VnpayTransactionStatus.cancelled) {
            return VnpayIpnResponse.builder().rspCode("02").message("Order already confirmed").build();
        }

        Payment payment = vnpayTxn.getPayment();
        String oldStatus = payment.getStatus().name();
        Integer orderId = payment.getOrder() != null ? payment.getOrder().getOrderId() : null;

        vnpayTxn.setVnpTransactionNo(params.get("vnp_TransactionNo"));
        vnpayTxn.setVnpResponseCode(vnpResponseCode);
        vnpayTxn.setVnpTransactionStatus(vnpTransactionStatus);
        vnpayTxn.setVnpBankCode(params.get("vnp_BankCode"));
        vnpayTxn.setVnpBankTranNo(params.get("vnp_BankTranNo"));
        vnpayTxn.setVnpCardType(params.get("vnp_CardType"));
        vnpayTxn.setVnpPayDate(params.get("vnp_PayDate"));
        vnpayTxn.setIpnData(params.toString());
        vnpayTxn.setIpnReceivedAt(LocalDateTime.now());

        boolean success = "00".equals(vnpResponseCode) && "00".equals(vnpTransactionStatus);

        if (success) {
            vnpayTxn.setStatus(VnpayTransactionStatus.success);
            vnpayTxn.setPaidAt(LocalDateTime.now());
            vnpayTxn.setIpnResponseCode("00");

            payment.setStatus(PaymentStatus.success);
            payment.setPaidAt(LocalDateTime.now());

            if (orderId != null) {
                reservedOrderService.finalizeReservedOrder(orderId);
            }
        } else if (VnpayUtil.isCancelledByUser(vnpResponseCode)) {
            vnpayTxn.setStatus(VnpayTransactionStatus.cancelled);
            vnpayTxn.setIpnResponseCode("00");
            payment.setStatus(PaymentStatus.cancelled);

            if (orderId != null) {
                reservedOrderService.releaseReservedOrder(orderId);
            }
        } else {
            vnpayTxn.setStatus(VnpayTransactionStatus.failed);
            vnpayTxn.setIpnResponseCode("00");
            payment.setStatus(PaymentStatus.failed);

            if (orderId != null) {
                reservedOrderService.releaseReservedOrder(orderId);
            }
        }

        payment.setUpdatedAt(LocalDateTime.now());
        vnpayTransactionRepository.save(vnpayTxn);
        paymentRepository.save(payment);

        savePaymentLog(payment, oldStatus, payment.getStatus().name(),
                PaymentLogAction.ipn,
                VnpayUtil.getResponseMessage(vnpResponseCode),
                params.toString(),
                payment.getOrder() != null ? payment.getOrder().getCreatedBy() : null);

        return VnpayIpnResponse.builder().rspCode("00").message("Confirm Success").build();
    }

    @Override
    public PaymentResponse queryTransaction(String vnpTxnRef) {
        VnpayTransaction vnpayTxn = vnpayTransactionRepository.findByVnpTxnRef(vnpTxnRef)
                .orElseThrow(() -> new AppException(ErrorCode.VNPAY_TRANSACTION_NOT_FOUND));
        return mapToPaymentResponse(vnpayTxn.getPayment(), vnpayTxn);
    }

    @Override
    public PaymentResponse getPaymentById(Integer paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new AppException(ErrorCode.PAYMENT_NOT_FOUND));
        VnpayTransaction vnpayTxn = vnpayTransactionRepository.findByPaymentPaymentId(paymentId).orElse(null);
        return mapToPaymentResponse(payment, vnpayTxn);
    }

    @Override
    public List<PaymentResponse> getPaymentsByOrderId(Integer orderId) {
        return paymentRepository.findByOrderOrderIdOrderByCreatedAtDesc(orderId)
                .stream()
                .map(p -> {
                    VnpayTransaction v = vnpayTransactionRepository.findByPaymentPaymentId(p.getPaymentId()).orElse(null);
                    return mapToPaymentResponse(p, v);
                })
                .collect(Collectors.toList());
    }

    private PaymentResponse mapToPaymentResponse(Payment payment, VnpayTransaction vnpayTxn) {
        PaymentResponse.PaymentResponseBuilder builder = PaymentResponse.builder()
                .paymentId(payment.getPaymentId())
                .orderId(payment.getOrder() != null ? payment.getOrder().getOrderId() : null)
                .amount(payment.getAmount())
                .type(payment.getType())
                .status(payment.getStatus())
                .paymentMethod(payment.getPaymentMethod())
                .transactionCode(payment.getTransactionCode())
                .description(payment.getDescription())
                .createdAt(payment.getCreatedAt())
                .paidAt(payment.getPaidAt());

        if (vnpayTxn != null) {
            builder.vnpTxnRef(vnpayTxn.getVnpTxnRef())
                    .vnpTransactionNo(vnpayTxn.getVnpTransactionNo())
                    .vnpBankCode(vnpayTxn.getVnpBankCode())
                    .vnpCardType(vnpayTxn.getVnpCardType())
                    .vnpResponseCode(vnpayTxn.getVnpResponseCode())
                    .vnpayStatus(vnpayTxn.getStatus());
        }
        return builder.build();
    }

    private void savePaymentLog(Payment payment, String oldStatus, String newStatus,
                                PaymentLogAction paymentLogAction, String message, String rawData, Account createBy) {
        PaymentLog logEntry = PaymentLog.builder()
                .payment(payment)
                .oldStatus(oldStatus)
                .newStatus(newStatus)
                .paymentLogAction(paymentLogAction)
                .message(message)
                .rawData(rawData)
                .createdBy(createBy)
                .build();
        paymentLogRepository.save(logEntry);
    }
}
