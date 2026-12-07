package com.along.library.repository;

import com.along.library.entity.cart.CartBookCopy;
import com.along.library.entity.cart.CartBookCopyId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CartBookCopyRepository extends JpaRepository<CartBookCopy, CartBookCopyId> {
    List<CartBookCopy> findByCart_CartId(Integer cartId);
    void deleteByCart_CartId(Integer cartId);
    boolean existsByBookCopy_BookCopyId(Integer copyId);
}
