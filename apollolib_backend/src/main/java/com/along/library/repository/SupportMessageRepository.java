package com.along.library.repository;

import com.along.library.entity.SupportMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SupportMessageRepository extends JpaRepository<SupportMessage, Long> {

    Page<SupportMessage> findBySupport_SupportIdOrderByCreatedAtAsc(
            Integer supportId,
            Pageable pageable
    );

    List<SupportMessage> findBySupport_SupportIdAndIsDeletedFalseOrderByCreatedAtAsc(
            Integer supportId
    );

    List<SupportMessage> findBySupport_SupportIdAndIsReadFalseAndSender_AccountIdNot(
            Integer supportId,
            Integer senderAccountId
    );

    Long countBySupport_SupportIdAndIsReadFalseAndSender_AccountIdNot(
            Integer supportId,
            Integer accountId
    );
}