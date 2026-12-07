package com.along.library.repository;

import com.along.library.entity.payment.PaymentLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PaymentLogRepository extends JpaRepository<PaymentLog, Integer> {

    List<PaymentLog> findByPaymentPaymentIdOrderByCreatedAtDesc(Integer paymentId);
}