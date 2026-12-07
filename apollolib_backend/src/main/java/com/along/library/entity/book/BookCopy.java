package com.along.library.entity.book;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "book_copy")
@NoArgsConstructor
@Data
public class BookCopy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "copy_id")
    private Integer bookCopyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @Column(name = "isbn")
    private String isbn;

    @Column(name = "copy_code")
    private String copyCode;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private BookCopyStatus status;

    @Column(name = "book_copy_condition")
    private BigDecimal bookCopyCondition;
}
