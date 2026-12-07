package com.along.library.repository;

import com.along.library.entity.order.BorrowOrderShipping;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BorrowOrderShippingRepository extends JpaRepository<BorrowOrderShipping, Integer> {
}
