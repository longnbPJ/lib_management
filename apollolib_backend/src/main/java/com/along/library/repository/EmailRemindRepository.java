package com.along.library.repository;

import com.along.library.entity.email.EmailRemind;
import com.along.library.entity.email.EmailRemindType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;

public interface EmailRemindRepository extends JpaRepository<EmailRemind, Long> {

    boolean existsByOrder_OrderIdAndRemindType(Integer orderId, EmailRemindType remindType);

    boolean existsByOrder_OrderIdAndRemindTypeAndSentDate(
            Integer orderId, EmailRemindType remindType, LocalDate sentDate
    );
}
