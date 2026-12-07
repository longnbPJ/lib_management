package com.along.library.repository;

import com.along.library.entity.payment.VnpayTransaction;
import com.along.library.entity.payment.VnpayTransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface VnpayTransactionRepository extends JpaRepository<VnpayTransaction, Integer> {
    Optional<VnpayTransaction> findByVnpTxnRef(String vnpTxnRef);
    Optional<VnpayTransaction> findByPaymentPaymentId(Integer paymentId);
    List<VnpayTransaction> findByStatusInAndExpiredAtBefore(
            List<VnpayTransactionStatus> statuses,
            LocalDateTime time
    );
}
