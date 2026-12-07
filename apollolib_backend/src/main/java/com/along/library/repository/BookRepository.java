package com.along.library.repository;

import com.along.library.entity.book.Book;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Integer> {
    Optional<Book> findByBookName(String title);
    Page<Book> findByBookNameContainingIgnoreCase(String bookName, Pageable pageable);
    @Query("""
    SELECT b
    FROM Book b
    LEFT JOIN BookCopy bc ON bc.book = b
    LEFT JOIN BorrowOrderDetail bod ON bod.copy = bc
    GROUP BY b
    ORDER BY COUNT(bod.id) DESC
    """)
    List<Book> findTopBorrowed(Pageable pageable);
}
