package com.along.library.repository;

import com.along.library.entity.cart.CategoryParent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CategoryParentRepository extends JpaRepository<CategoryParent, Integer> {
    boolean existsByParentName(String parentName);
    Page<CategoryParent> findByParentNameContainingIgnoreCase(String keyword, Pageable pageable);

}
