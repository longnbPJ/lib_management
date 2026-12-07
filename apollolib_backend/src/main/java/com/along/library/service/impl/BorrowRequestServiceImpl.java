package com.along.library.service.impl;

import com.along.library.dto.response.BorrowOrderResponse;
import com.along.library.dto.response.RefundPaymentResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.entity.order.*;
import com.along.library.entity.payment.PaymentLogAction;
import com.along.library.entity.payment.PaymentMethod;
import com.along.library.entity.payment.PaymentStatus;
import com.along.library.entity.payment.PaymentType;
import com.along.library.repository.*;
import com.along.library.entity.order.*;
import com.along.library.entity.payment.Payment;
import com.along.library.entity.payment.PaymentLog;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.BorrowOrderMapper;
import com.along.library.repository.*;
import com.along.library.service.BorrowRequestService;
import com.along.library.util.NtpTimeService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BorrowRequestServiceImpl implements BorrowRequestService {
    private final BorrowOrderDetailRepository borrowOrderDetailRepository;
    private final BookCopyRepository bookCopyRepository;
    private final BorrowOrderRepository borrowOrderRepository;
    private final BorrowOrderMapper mapper;
    private final PaymentRepository paymentRepository;
    private final PaymentLogRepository paymentLogRepository;
    private final NtpTimeService ntpTimeService;

    @Override
    public Page<BorrowOrderResponse> getAll(int page, int size, String keyword, String statuses) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("orderId").descending());

        Integer keywordNumber = null;
        try {
            keywordNumber = Integer.parseInt(keyword);
        } catch (Exception ignore) {}

        List<String> statusList = null;

        if (statuses != null && !statuses.isBlank()) {
            statusList = Arrays.stream(statuses.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .toList();
        }


        Page<BorrowOrder> orders =
                borrowOrderRepository.searchAll(keyword, keywordNumber, statusList, pageable);

        Page<BorrowOrderResponse> dtoPage = orders.map(mapper::toResponse);

        dtoPage.forEach(dto -> {
            boolean hasPendingRefund = paymentRepository
                    .existsByOrderOrderIdAndTypeAndStatus(
                            dto.getOrderId(),
                            PaymentType.refund,
                            PaymentStatus.pending
                    );
            dto.setHasPendingRefund(hasPendingRefund);
        });

        return dtoPage;
    }


    @Override
    @Transactional
    public BorrowOrderResponse update(Integer orderId, String statusText, BigDecimal condition) {

        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        LocalDateTime now = ntpTimeService.now();

        if (order.getOrderStatus() == BorrowOrderStatus.approved &&
                order.getFeeStartDate() != null &&
                now.isAfter(order.getFeeStartDate())) {

            order.setOrderStatus(BorrowOrderStatus.overdue);
        }

        BorrowOrderStatus newStatus;
        try {
            newStatus = BorrowOrderStatus.valueOf(statusText.toLowerCase());
        } catch (Exception e) {
            throw new AppException(ErrorCode.INVALID_ORDER_STATUS);
        }

        switch (newStatus) {

            case approved:
                order.setBorrowDate(now);
                break;

            case cancelled:
                if (order.getOrderStatus() == BorrowOrderStatus.pending) {
                } else if (order.getOrderStatus() == BorrowOrderStatus.approved) {
                    if (order.getBorrowOrderDeliveryMethod() != BorrowOrderDeliveryMethod.delivery
                            || order.getGhnOrderCode() == null) {
                        throw new AppException(ErrorCode.CANNOT_CANCEL);
                    }
                } else {
                    throw new AppException(ErrorCode.CANNOT_CANCEL);
                }

                List<BorrowOrderDetail> details =
                        borrowOrderDetailRepository.findByOrder(order);
                for (BorrowOrderDetail d : details) {
                    BookCopy copy = d.getCopy();
                    if (copy != null) {
                        copy.setStatus(BookCopyStatus.available);
                        bookCopyRepository.save(copy);
                    }
                }
                break;

            case overdue:
                if (!now.isAfter(order.getFeeStartDate())) {
                    throw new AppException(ErrorCode.ORDER_NOT_OVERDUE);
                }
                break;

            case bought:
                break;

            case returned:
                order.setActualReturnDate(now);
                long overdueDays = ChronoUnit.DAYS.between(order.getFeeStartDate(), now);

                if (overdueDays < 0) {
                    overdueDays = 0;
                }
                BigDecimal extraFee = BigDecimal
                        .valueOf(overdueDays)
                        .multiply(order.getExtraFeePerDay());

                order.setExtraFeeTotal(extraFee);

                if (order.getDetails() != null) {
                    for (BorrowOrderDetail detail : order.getDetails()) {

                        detail.setReturnedDate(now);

                        detail.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.returned);
                        BigDecimal cond = (condition != null)
                                ? condition
                                : detail.getCopy().getBookCopyCondition();

                        detail.setReturnBookCopyCondition(cond);
                        BookCopy copy = detail.getCopy();
                        if (cond.compareTo(BigDecimal.ZERO) == 0) {
                            copy.setStatus(BookCopyStatus.lost);
                        } else {
                            copy.setStatus(BookCopyStatus.available);
                        }
                        copy.setBookCopyCondition(cond);
                        borrowOrderDetailRepository.save(detail);
                        bookCopyRepository.save(copy);
                    }
                }
                createPendingRefundPayment(order);

                break;
        }

        order.setOrderStatus(newStatus);

        BorrowOrder saved = borrowOrderRepository.save(order);

        return mapper.toResponse(saved);
    }

    @Override
    public BorrowOrderResponse getOne(Integer orderId) {
        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        return mapper.toResponse(order);
    }

    @Override
    @Transactional
    public void updateCopyCondition(Integer orderId, Integer copyId, BigDecimal condition) {
        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        BorrowOrderDetail detail = order.getDetails().stream()
                .filter(d -> d.getCopy().getBookCopyId().equals(copyId))
                .findFirst()
                .orElseThrow(() -> new AppException(ErrorCode.BOOK_COPY_NOT_FOUND));

        detail.setReturnBookCopyCondition(condition);

        BookCopy copy = detail.getCopy();
        copy.setBookCopyCondition(condition);

        borrowOrderDetailRepository.save(detail);
        bookCopyRepository.save(copy);
    }
    private BigDecimal calculateDamageFee(BorrowOrder order) {

        List<BorrowOrderDetail> details =
                borrowOrderDetailRepository.findByOrder_OrderId(order.getOrderId());


        BigDecimal total = BigDecimal.ZERO;

        for (BorrowOrderDetail d : details) {

            BigDecimal borrowCond = d.getBorrowBookCopyCondition(); // 1.0
            BigDecimal returnCond = d.getReturnBookCopyCondition(); // 0.2
            BigDecimal price = d.getPriceAtTime(); // 35000

            if (borrowCond == null || returnCond == null || price == null) {
                continue;
            }

            // FE: (borrow - return) * (price / borrow)
            BigDecimal lostPercent = borrowCond.subtract(returnCond);

            if (lostPercent.compareTo(BigDecimal.ZERO) < 0) {
                lostPercent = BigDecimal.ZERO;
            }

            BigDecimal multiplier = price.divide(borrowCond, 10, RoundingMode.HALF_UP);
            BigDecimal damage = lostPercent.multiply(multiplier);

            total = total.add(damage);
        }

        return total;
    }
    private BigDecimal calculateLateFee(BorrowOrder order) {

        if (order.getFeeStartDate() == null) return BigDecimal.ZERO;

        long days = ChronoUnit.DAYS.between(
                order.getFeeStartDate(),
                ntpTimeService.now()
        );


        if (days < 0) days = 0;

        return order.getExtraFeePerDay()
                .multiply(BigDecimal.valueOf(days));
    }


    private void createPendingRefundPayment(BorrowOrder order) {

        if (!BorrowOrderType.borrow.equals(order.getBorrowOrderType())) return;

        boolean hasRefund = paymentRepository.existsByOrderOrderIdAndType(
                order.getOrderId(),
                PaymentType.refund
        );
        if (hasRefund) return;

        BigDecimal damageFee = calculateDamageFee(order);

        BigDecimal lateFee = calculateLateFee(order);

        BigDecimal extraFee = damageFee.add(lateFee);

        order.setExtraFeeTotal(extraFee);
        borrowOrderRepository.save(order);

        BigDecimal deposit = Optional.ofNullable(order.getDepositAmount())
                .orElse(BigDecimal.ZERO);

        BigDecimal refundAmount = deposit.subtract(extraFee);

        if (refundAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return;
        }

        Payment refundPayment = Payment.builder()
                .order(order)
                .amount(refundAmount)
                .type(PaymentType.refund)
                .status(PaymentStatus.pending)
                .paymentMethod(null)
                .transactionCode("REF-" + order.getOrderId() + "-" + System.currentTimeMillis())
                .description("Hoàn tiền cọc đơn #" + order.getOrderId())
                .createdAt(ntpTimeService.now())
                .updatedAt(ntpTimeService.now())
                .paidAt(null)
                .build();

        refundPayment = paymentRepository.save(refundPayment);

        // ===== 6. Log =====
        PaymentLog log = PaymentLog.builder()
                .payment(refundPayment)
                .oldStatus(null)
                .newStatus(PaymentStatus.pending.name())
                .paymentLogAction(PaymentLogAction.refund)
                .message("Tạo yêu cầu hoàn tiền cọc (pending) cho đơn #" + order.getOrderId())
                .rawData(null)
                .createdBy(order.getCreatedBy())
                .build();

        paymentLogRepository.save(log);
    }


    private RefundPaymentResponse toRefundDto(Payment p) {

        BorrowOrder order = p.getOrder();
        Account borrower = (order != null) ? order.getBorrower() : null;

        String bankAccountNumber = (borrower != null) ? borrower.getBankAccountNumber() : null;
        String bankName = (borrower != null) ? borrower.getBankName() : null;
        String bankCode = (borrower != null) ? borrower.getBankCode() : null;

        return RefundPaymentResponse.builder()
                .paymentId(p.getPaymentId())
                .orderId(order != null ? order.getOrderId() : null)
                .amount(p.getAmount())
                .type(p.getType() != null ? p.getType().name() : null)
                .status(p.getStatus() != null ? p.getStatus().name() : null)
                .paymentMethod(p.getPaymentMethod() != null ? p.getPaymentMethod().name() : null)
                .transactionCode(p.getTransactionCode())
                .description(p.getDescription())
                .note(p.getNote())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .paidAt(p.getPaidAt())

                // ====== THÊM MỚI ======
                .bankAccountNumber(bankAccountNumber)
                .bankName(bankName)
                .bankCode(bankCode)
                // =======================

                .build();
    }


    @Override
    @Transactional
    public RefundPaymentResponse confirmRefund(Integer orderId, PaymentMethod method) {

        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        Payment refundPayment = paymentRepository
                .findTopByOrderOrderIdAndTypeAndStatusOrderByCreatedAtDesc(
                        orderId,
                        PaymentType.refund,
                        PaymentStatus.pending
                )
                .orElseThrow(() -> new AppException(ErrorCode.REFUND_NOT_FOUND));

        String oldStatus = refundPayment.getStatus().name();

        refundPayment.setPaymentMethod(method);             // cash / bank_transfer
        refundPayment.setStatus(PaymentStatus.success);
        refundPayment.setPaidAt(ntpTimeService.now());
        refundPayment.setUpdatedAt(ntpTimeService.now());

        refundPayment = paymentRepository.save(refundPayment);

        PaymentLog log = PaymentLog.builder()
                .payment(refundPayment)
                .oldStatus(oldStatus)
                .newStatus(PaymentStatus.success.name())
                .paymentLogAction(PaymentLogAction.refund)
                .message("Xác nhận hoàn tiền cọc (success) cho đơn #" + orderId
                        + " bằng " + method.name())
                .rawData(null)
                .createdBy(order.getCreatedBy())
                .build();

        paymentLogRepository.save(log);

        // CHỈ TRẢ DTO RA NGOÀI – KHÔNG TRẢ ENTITY Payment
        return toRefundDto(refundPayment);
    }

    @Override
    @Transactional
    public RefundPaymentResponse getPendingRefund(Integer orderId) {
        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        if (order.getOrderStatus() != BorrowOrderStatus.returned) {
            return null; // hoặc throw new AppException(ErrorCode.ORDER_NOT_RETURNED)
        }

        // Tìm payment refund pending mới nhất
        Optional<Payment> refundPaymentOpt = paymentRepository
                .findTopByOrderOrderIdAndTypeAndStatusOrderByCreatedAtDesc(
                        orderId,
                        PaymentType.refund,
                        PaymentStatus.pending
                );

        // Nếu không còn refund pending => trả về null
        if (refundPaymentOpt.isEmpty()) {
            return null;
        }

        return toRefundDto(refundPaymentOpt.get());
    }


}
