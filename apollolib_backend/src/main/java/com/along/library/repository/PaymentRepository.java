package com.along.library.repository;

import com.along.library.dto.response.PaymentHistoryResponse;
import com.along.library.entity.payment.Payment;
import com.along.library.entity.payment.PaymentStatus;
import com.along.library.entity.payment.PaymentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {

    Optional<Payment> findByTransactionCode(String transactionCode);

    List<Payment> findByOrderOrderIdOrderByCreatedAtDesc(Integer orderId);

    List<Payment> findByStatus(PaymentStatus status);

    @Query("SELECT p FROM Payment p WHERE p.order.borrower.accountId = :accountId ORDER BY p.createdAt DESC")
    List<Payment> findByAccountId(@Param("accountId") Integer accountId);

    @Query("SELECT p FROM Payment p WHERE p.status = :status AND p.createdAt < :before")
    List<Payment> findPendingPaymentsBefore(@Param("status") PaymentStatus status,
                                            @Param("before") LocalDateTime before);

    @Query("""
                SELECT new com.along.library.dto.response.PaymentHistoryResponse(
                    p.paymentId,
                    p.order.orderId,
                    p.amount,
                    p.type,
                    p.status,
                    p.paymentMethod,
                    p.transactionCode,
                    p.createdAt,
                    p.paidAt,
                    bo.orderStatus
                )
                FROM Payment p
                JOIN BorrowOrder bo ON p.order.orderId = bo.orderId
                WHERE bo.borrower.accountId = :accountId
                ORDER BY p.createdAt DESC
            """)
    List<PaymentHistoryResponse> findHistoryByUser(Integer accountId);

    Optional<Payment> findByOrder_OrderId(Integer orderId);
    boolean existsByOrderOrderIdAndType(Integer orderId, PaymentType type);
    Optional<Payment> findTopByOrderOrderIdAndTypeAndStatusOrderByCreatedAtDesc(
            Integer orderId,
            PaymentType type,
            PaymentStatus status
    );
    boolean existsByOrderOrderIdAndTypeAndStatus(
            Integer orderId,
            PaymentType type,
            PaymentStatus status
    );
}