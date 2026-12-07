package com.along.library.entity.cart;

import com.along.library.entity.book.BookCopy;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cart_book_copy")
@Data
@NoArgsConstructor
public class CartBookCopy {

    @EmbeddedId
    private CartBookCopyId id;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("cartId")
    @JoinColumn(name = "cart_id", nullable = false)
    private Cart cart;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("copyId")
    @JoinColumn(name = "copy_id", nullable = false)
    private BookCopy bookCopy;
}
