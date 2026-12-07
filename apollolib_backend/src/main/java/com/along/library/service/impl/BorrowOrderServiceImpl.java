package com.along.library.service.impl;

import com.along.library.dto.response.BorrowOrderCurrentResponse;
import com.along.library.dto.response.BorrowedBookItemResponse;
import com.along.library.entity.payment.PaymentStatus;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderPaymentStatus;
import com.along.library.entity.order.BorrowOrderStatus;
import com.along.library.entity.order.BorrowOrderType;
import com.along.library.entity.payment.Payment;
import com.along.library.mapper.GhnStatusMapper;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.repository.PaymentRepository;
import com.along.library.service.BorrowOrderService;

import jakarta.transaction.Transactional;

import com.along.library.util.NtpTimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class BorrowOrderServiceImpl implements BorrowOrderService {

    private final BorrowOrderRepository borrowOrderRepository;

    private final PaymentRepository paymentRepository;
    private final NtpTimeService ntpTimeService;

    @Override
    public List<BorrowOrderCurrentResponse> getCurrentBorrowOrders(Integer accountId) {
        LocalDateTime now = ntpTimeService.now();

        List<Object[]> rows = borrowOrderRepository.findCurrentBorrowOrders(accountId);

        Map<Integer, BorrowOrderCurrentResponse> grouped = new LinkedHashMap<>();

        for (Object[] r : rows) {

            Integer orderId = ((Number) r[0]).intValue();
            BorrowOrderStatus statusEnum = (BorrowOrderStatus) r[7];
            BorrowOrderType borrowOrderType = (BorrowOrderType) r[15]; // Thay đổi chỉ số cho đúng với order_status
            String ghnOrderCode = (String) r[21];
            grouped.putIfAbsent(orderId, new BorrowOrderCurrentResponse(
                    orderId,
                    (LocalDateTime) r[1],       // borrow_date
                    (LocalDateTime) r[2],       // actual_return_date
                    (LocalDateTime) r[3],       // fee_start_date
                    (LocalDateTime) r[4],       // return_deadline
                    (BigDecimal) r[5],          // base_fee
                    (BigDecimal) r[6],          // extra_fee_per_day
                    (BigDecimal) r[8],          // deposit_amount
                    (BigDecimal) r[9],          // total_amount
                    (String) r[10],             // note
                    (String) r[11],             // delivery_address
                    (String) r[12],             // receiver_name
                    (String) r[13],             // receiver_phone
                    (BigDecimal) r[14],         // shipping_fee
                    borrowOrderType,             // order_type
                    statusEnum,                 // order_status
                    ghnOrderCode,
                    new ArrayList<>(),
                    BigDecimal.ZERO
            ));

            grouped.get(orderId).getBooks().add(
                    new BorrowedBookItemResponse(
                            ((Number) r[16]).intValue(),  // copy_id
                            ((Number) r[17]).intValue(),  // book_id
                            (String) r[18],               // book_name
                            (String) r[19],               // image
                            (LocalDateTime) r[20]         // borrowed_date
                    )
            );
        }
        for (BorrowOrderCurrentResponse dto : grouped.values()) {

            BigDecimal refundAmount = calculateRefundAmount(
                    dto.getTotalAmount(),
                    dto.getBaseFee(),
                    dto.getExtraFeePerDay(),
                    dto.getShippingFee(),
                    dto.getFeeStartDate(),
                    dto.getBooks().size()
            );

            dto.setRefundAmount(refundAmount);
        }


        return new ArrayList<>(grouped.values());
    }


    private BigDecimal calculateRefundAmount(
            BigDecimal totalAmount,
            BigDecimal baseFee,
            BigDecimal extraFeePerDay,
            BigDecimal shippingFee,
            LocalDateTime feeStartDate,
            int bookCount
    ) {
        LocalDateTime now = ntpTimeService.now();


        long overdueDays = 0;

        if (feeStartDate != null) {
            overdueDays = ChronoUnit.DAYS.between(
                    feeStartDate.toLocalDate(),
                    now
            );

            if (overdueDays < 0) overdueDays = 0;
        }

        BigDecimal rentFee = baseFee.multiply(BigDecimal.valueOf(bookCount));
        BigDecimal extraFee = extraFeePerDay.multiply(BigDecimal.valueOf(overdueDays));
        BigDecimal shipFee = shippingFee == null ? BigDecimal.ZERO : shippingFee;

        BigDecimal refund = totalAmount
                .subtract(rentFee)
                .subtract(shipFee)
                .subtract(extraFee);

        return refund.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : refund;
    }


    @Override
    @Transactional
    public void handleGhnStatus(BorrowOrder order, String ghnStatus) {

        BorrowOrderStatus newStatus = GhnStatusMapper.map(ghnStatus);

        if (order.getOrderStatus() == newStatus)
            return;

        order.setOrderStatus(newStatus);
        borrowOrderRepository.save(order);

        // Nếu GHN cancel → không update payment
        if (newStatus == BorrowOrderStatus.cancelled)
            return;

// Nếu GHN delivered → update payment + update borrow_order.payment_status
        if (newStatus == BorrowOrderStatus.received) {

            // 1. Update PAYMENT
            Optional<Payment> optional = paymentRepository.findByOrder_OrderId(order.getOrderId());

            if (optional.isPresent()) {
                Payment payment = optional.get();

                if (payment.getStatus() != PaymentStatus.success) {
                    payment.setStatus(PaymentStatus.success);
                    payment.setPaidAt(LocalDateTime.now());
                    paymentRepository.save(payment);
                }
            }

            // 2. Update payment_status trong bảng borrow_order
            order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.paid);
            borrowOrderRepository.save(order);
        }

    }

}
