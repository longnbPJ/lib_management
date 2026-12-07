package com.along.library.repository;

import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookCopyRepository extends JpaRepository<BookCopy,Integer> {
    List<BookCopy> findByBook_BookId(Integer bookId);
    Page<BookCopy> findByBook_BookId(Integer bookId, Pageable pageable);
    @Query(value = """
    SELECT 
        CAST(ROUND(book_copy_condition * 100, 0) AS INT) AS condition_percent,
        COUNT(*) AS quantity
    FROM book_copy
    WHERE book_id = :bookId
      AND status = 'available'
    GROUP BY CAST(ROUND(book_copy_condition * 100, 0) AS INT)
    ORDER BY condition_percent DESC
""", nativeQuery = true)
    List<Object[]> countCopiesByCondition(@Param("bookId") Integer bookId);


    @Query(value = """
    SELECT TOP 1 *
    FROM book_copy bc
    WHERE bc.book_id = :bookId
      AND bc.status = 'available'
      AND ROUND(bc.book_copy_condition * 100, 0) = :condition
      AND bc.copy_id NOT IN (
          SELECT cbc.copy_id
          FROM cart_book_copy cbc
          JOIN cart c ON c.cart_id = cbc.cart_id
          WHERE c.account_id = :accountId
      )
""", nativeQuery = true)
    Optional<BookCopy> findFirstAvailableCopyNotInCart(@Param("bookId") Integer bookId,
                                                       @Param("condition") BigDecimal condition,
                                                       @Param("accountId") Integer accountId);

    //cho guest
    @Query(value = """
    SELECT TOP 1 *
    FROM book_copy
    WHERE book_id = :bookId
      AND status = 'available'
      AND ROUND(book_copy_condition * 100, 0) = :condition
      AND (
           :excludeIds IS NULL 
           OR copy_id NOT IN (:excludeIds)
      )
    ORDER BY copy_id ASC
""", nativeQuery = true)

    Optional<BookCopy> findFirstAvailableCopyForGuest(
            @Param("bookId") Integer bookId,
            @Param("condition") BigDecimal condition,
            @Param("excludeIds") List<Integer> excludeIds);

    List<BookCopy> findByIsbnAndStatusAndBookCopyConditionGreaterThanEqual(
            String isbn,
            BookCopyStatus status,
            BigDecimal condition
    );

    List<BookCopy> findByStatusAndBookCopyConditionGreaterThanEqual(
            BookCopyStatus status,
            BigDecimal condition
    );
    long countByBook_BookIdAndStatus(Integer bookId, BookCopyStatus status);

}
