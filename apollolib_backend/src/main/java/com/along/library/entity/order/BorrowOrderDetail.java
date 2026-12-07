package com.along.library.entity.order;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.along.library.entity.book.BookCopy;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "borrow_order_detail")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BorrowOrderDetail {

    @EmbeddedId
    private BorrowOrderDetailId id;

    @ManyToOne
    @MapsId("orderId")
    @JoinColumn(name = "order_id")
    @JsonBackReference
    private BorrowOrder order;


    @ManyToOne
    @MapsId("copyId")
    @JoinColumn(name = "copy_id")
    private BookCopy copy;

    @Column(name = "borrowed_date")
    private LocalDateTime borrowedDate;

    @Column(name = "returned_date")
    private LocalDateTime returnedDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "borrow_order_detail_status")
    private BorrowOrderDetailStatus borrowOrderDetailStatus;

    @Column(name = "borrow_book_copy_condition")
    private BigDecimal borrowBookCopyCondition;

    @Column(name = "return_book_copy_condition")
    private BigDecimal returnBookCopyCondition;

    @Column(name = "price_at_time", precision = 12, scale = 2)
    private BigDecimal priceAtTime;
}
