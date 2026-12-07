package com.along.library.repository;

import com.along.library.entity.account.Account;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BorrowOrderRepository extends JpaRepository<BorrowOrder, Integer> {

    // ================= CHECK ĐÃ TỪNG MƯỢN SÁCH CHƯA (DÙNG CHO REVIEW) =================
    @Query("""
                SELECT CASE WHEN COUNT(d) > 0 THEN TRUE ELSE FALSE END 
                FROM BorrowOrder o
                JOIN o.details d
                JOIN d.copy c
                JOIN c.book b
                WHERE o.borrower = :borrower
                  AND b.bookId = :bookId
                  AND o.orderStatus <> 'cancelled'
            """)
    boolean hasBorrowedBook(
            @Param("borrower") Account borrower,
            @Param("bookId") Integer bookId
    );

    // ================= SEARCH ĐƠN HÀNG =================
    @Query("""
            SELECT o FROM BorrowOrder o
            LEFT JOIN o.borrower b
            WHERE 
                (
                    :keywordNumber IS NOT NULL 
                    AND o.orderId = :keywordNumber
                )
                OR (
                    :keywordNumber IS NULL AND (
                        (b.fullName IS NOT NULL AND LOWER(b.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')))
                        OR (b.userName IS NOT NULL AND LOWER(b.userName) LIKE LOWER(CONCAT('%', :keyword, '%')))
                        OR (b.email IS NOT NULL AND LOWER(b.email) LIKE LOWER(CONCAT('%', :keyword, '%')))
                        OR (b.phone IS NOT NULL AND LOWER(b.phone) LIKE LOWER(CONCAT('%', :keyword, '%')))
                        OR (o.receiverName IS NOT NULL AND LOWER(o.receiverName) LIKE LOWER(CONCAT('%', :keyword, '%')))
                        OR (o.receiverPhone IS NOT NULL AND LOWER(o.receiverPhone) LIKE LOWER(CONCAT('%', :keyword, '%')))
                        OR LOWER(o.createdBy.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(o.createdBy.userName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(CAST(o.orderStatus AS string)) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    )
                )
                AND (:statuses IS NULL OR o.orderStatus IN :statuses)
            """)
    Page<BorrowOrder> searchAll(
            @Param("keyword") String keyword,
            @Param("keywordNumber") Integer keywordNumber,
            @Param("statuses") List<String> statuses,
            Pageable pageable
    );


    @Override
    @EntityGraph(attributePaths = {"borrower", "createdBy"})
    Page<BorrowOrder> findAll(Pageable pageable);

    // ================= LẤY ĐƠN ĐANG MƯỢN (READER) =================
    @Query("""
    SELECT bo.orderId,
           bo.borrowDate,
           bo.actualReturnDate,
           bo.feeStartDate,
           bo.returnDeadline,
           bo.baseFee,
           bo.extraFeePerDay,
           bo.orderStatus,
           bo.depositAmount,
           bo.totalAmount,
           bo.note,
           bo.deliveryAddress,
           bo.receiverName,
           bo.receiverPhone,
           bo.shippingFee,
           bo.borrowOrderType,
           bc.bookCopyId,
           b.bookId,
           b.bookName,
           b.image,
           bod.borrowedDate,
           bo.ghnOrderCode
    FROM BorrowOrder bo
    JOIN bo.details bod
    JOIN bod.copy bc
    JOIN bc.book b
    WHERE bo.borrower.accountId = :accountId
    ORDER BY bo.orderId
""")
    List<Object[]> findCurrentBorrowOrders(Integer accountId);



    // Top 10 sách mượn nhiều nhất
    @Query(value =
            "SELECT TOP 10 " +
                    "    b.book_id AS book_id, " +
                    "    b.book_name AS book_name, " +
                    "    COUNT(*) AS borrow_count " +
                    "FROM borrow_order_detail d " +
                    "JOIN borrow_order o   ON d.order_id = o.order_id " +
                    "JOIN book_copy bc     ON d.copy_id = bc.copy_id " +
                    "JOIN book b           ON bc.book_id = b.book_id " +
                    "WHERE o.order_status IN ('approved','overdue','bought','returned') " +
                    "  AND o.borrow_date >= :fromDate " +
                    "  AND o.borrow_date <  :toDate " +
                    "GROUP BY b.book_id, b.book_name " +
                    "ORDER BY borrow_count DESC, b.book_id ASC",
            nativeQuery = true)
    List<Object[]> findTopBorrowedBooks(
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate
    );

    // Top 10 sách mượn ít nhất (chỉ tính những sách có mượn trong khoảng)
    @Query(value =
            "WITH BookBorrowCount AS ( " +
                    "    SELECT " +
                    "        b.book_id  AS book_id, " +
                    "        b.book_name AS book_name, " +
                    "        COUNT(*)   AS borrow_count " +
                    "    FROM borrow_order_detail d " +
                    "    JOIN borrow_order o   ON d.order_id = o.order_id " +
                    "    JOIN book_copy bc     ON d.copy_id = bc.copy_id " +
                    "    JOIN book b           ON bc.book_id = b.book_id " +
                    "    WHERE o.order_status IN ('approved','overdue','bought','returned') " +
                    "      AND o.borrow_date >= :fromDate " +
                    "      AND o.borrow_date <  :toDate " +
                    "    GROUP BY b.book_id, b.book_name " +
                    ") " +
                    "SELECT TOP 10 book_id, book_name, borrow_count " +
                    "FROM BookBorrowCount " +
                    "ORDER BY borrow_count ASC, book_id ASC",
            nativeQuery = true)
    List<Object[]> findLeastBorrowedBooks(
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate
    );

    // Top 10 độc giả mượn nhiều sách nhất
    @Query(value =
            "SELECT TOP 10 " +
                    "    a.account_id AS account_id, " +
                    "    a.full_name  AS full_name, " +
                    "    a.email      AS email, " +
                    "    COUNT(*)     AS total_borrowed_books " +
                    "FROM borrow_order_detail d " +
                    "JOIN borrow_order o ON d.order_id = o.order_id " +
                    "JOIN account a      ON o.borrower_id = a.account_id " +
                    "WHERE o.order_status IN ('approved','overdue','bought','returned') " +
                    "  AND o.borrow_date >= :fromDate " +
                    "  AND o.borrow_date <  :toDate " +
                    "  AND o.borrower_id IS NOT NULL " +
                    "GROUP BY a.account_id, a.full_name, a.email " +
                    "ORDER BY total_borrowed_books DESC, a.account_id ASC",
            nativeQuery = true)
    List<Object[]> findTopReaders(
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate
    );

    // Số đơn overdue trong khoảng
    @Query(value =
            "SELECT CAST(COUNT(*) AS BIGINT) " +
                    "FROM borrow_order o " +
                    "WHERE o.order_status = 'overdue' " +
                    "  AND o.borrow_date >= :fromDate " +
                    "  AND o.borrow_date <  :toDate",
            nativeQuery = true)
    Long countOverdueOrders(
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate
    );

    @Query("""
    SELECT bo.orderStatus, COUNT(bo)
    FROM BorrowOrder bo
    WHERE bo.borrowDate >= :from
      AND bo.borrowDate < :to
    GROUP BY bo.orderStatus
""")
    List<Object[]> countOrdersByStatus(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to
    );




    List<BorrowOrder> findAllByOrderStatus(BorrowOrderStatus status);

    List<BorrowOrder> findTop5ByBorrower_AccountIdOrderByBorrowDateDesc(Integer accountId);
    List<BorrowOrder> findAllByGhnOrderCodeIsNotNull();
}