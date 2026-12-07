package com.along.library.repository;

import com.along.library.entity.support.Support;
import com.along.library.entity.support.SupportCategory;
import com.along.library.entity.support.SupportPriority;
import com.along.library.entity.support.SupportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface SupportRepository extends JpaRepository<Support, Integer> {

    Optional<Support> findByTicketCode(String ticketCode);

    Page<Support> findByAccount_AccountId(Integer accountId, Pageable pageable);
    List<Support> findByAccount_AccountIdOrderByCreatedAtDesc(Integer accountId);

    @Query("""
        SELECT s FROM Support s
        WHERE (:status IS NULL OR s.status = :status)
          AND (:priority IS NULL OR s.priority = :priority)
          AND (:category IS NULL OR s.category = :category)
          AND (:assignedToId IS NULL OR s.assignedTo.accountId = :assignedToId)
          AND (:keyword IS NULL OR 
               LOWER(s.ticketCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(s.subject) LIKE LOWER(CONCAT('%', :keyword, '%')) OR
               LOWER(s.message) LIKE LOWER(CONCAT('%', :keyword, '%')))
          AND (:fromDate IS NULL OR s.createdAt >= :fromDate)
          AND (:toDate IS NULL OR s.createdAt <= :toDate)
        ORDER BY s.createdAt DESC
        """)
    Page<Support> searchSupportTickets(
            @Param("status") SupportStatus status,
            @Param("priority") SupportPriority priority,
            @Param("category") SupportCategory category,
            @Param("assignedToId") Integer assignedToId,
            @Param("keyword") String keyword,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            Pageable pageable);

    Integer countByStatus(SupportStatus status);
    Integer countByStatusAndAccount_AccountId(SupportStatus status, Integer accountId);

    boolean existsBySupportIdAndAccount_AccountId(Integer supportId, Integer accountId);

    List<Support> findTop10ByOrderByCreatedAtDesc();
}
