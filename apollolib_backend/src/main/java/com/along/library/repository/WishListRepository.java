package com.along.library.repository;

import com.along.library.entity.WishList;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishListRepository extends JpaRepository<WishList, Integer> {
    List<WishList> findByAccount_AccountId(Integer accountId);

    Optional<WishList> findByAccount_AccountIdAndBook_BookId(Integer accountId, Integer bookId);

    void deleteByAccount_AccountIdAndBook_BookId(Integer accountId, Integer bookId);

}
