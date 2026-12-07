package com.along.library.repository;

import com.along.library.entity.account.Account;
import com.along.library.entity.cart.Cart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Integer> {
    Optional<Cart> findByAccount(Account account);
    Optional<Cart> findByAccount_AccountId(Integer accountId);
}
