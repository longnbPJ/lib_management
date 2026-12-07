package com.along.library.scheduler;

import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.payment.*;
import com.along.library.repository.PaymentLogRepository;
import com.along.library.repository.PaymentRepository;
import com.along.library.repository.VnpayTransactionRepository;
import com.along.library.entity.payment.*;
import com.along.library.repository.*;
import com.along.library.service.ReservedOrderService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class VnpayExpireJob {

    private final VnpayTransactionRepository vnpayTransactionRepository;
    private final PaymentRepository paymentRepository;
    private final PaymentLogRepository paymentLogRepository;
    private final ReservedOrderService reservedOrderService;

    @Scheduled(cron = "0 * * * * *")
    @Transactional
    public void releaseExpiredTransactions() {

        List<VnpayTransactionStatus> expirableStatuses =
                Arrays.asList(VnpayTransactionStatus.pending, VnpayTransactionStatus.processing);

        List<VnpayTransaction> expiredList =
                vnpayTransactionRepository.findByStatusInAndExpiredAtBefore(
                        expirableStatuses,
                        LocalDateTime.now()
                );

        for (VnpayTransaction tx : expiredList) {

            Payment payment = tx.getPayment();
            if (payment == null || payment.getOrder() == null) {
                tx.setStatus(VnpayTransactionStatus.expired);
                vnpayTransactionRepository.save(tx);
                continue;
            }

            BorrowOrder order = payment.getOrder();
            Integer orderId = order.getOrderId();

            if (tx.getStatus() == VnpayTransactionStatus.success ||
                    payment.getStatus() == PaymentStatus.success) {
                continue;
            }

            // 1) release order + copy + detail
            reservedOrderService.releaseReservedOrder(orderId);

            // 2) mark tx expired
            tx.setStatus(VnpayTransactionStatus.expired);
            tx.setIpnResponseCode("00");
            vnpayTransactionRepository.save(tx);

            // 3) payment failed
            String oldPaymentStatus = payment.getStatus().name();
            payment.setStatus(PaymentStatus.failed);
            payment.setUpdatedAt(LocalDateTime.now());
            paymentRepository.save(payment);

            // 4) log
            paymentLogRepository.save(
                    PaymentLog.builder()
                            .payment(payment)
                            .oldStatus(oldPaymentStatus)
                            .newStatus(PaymentStatus.failed.name())
                            .paymentLogAction(PaymentLogAction.expire)
                            .message("Giao dịch VNPay hết hạn, tự động release sách")
                            .rawData(tx.getVnpTxnRef())
                            .createdBy(order.getCreatedBy())
                            .createdAt(LocalDateTime.now())
                            .build()
            );

            log.info("Expired VNPay txnRef={}, orderId={} released.",
                    tx.getVnpTxnRef(), orderId);
        }
    }
}
