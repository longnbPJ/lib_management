package com.along.library.repository;

import com.along.library.entity.cart.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, Integer> {
    Optional<Category> findCategoryByCategoryName(String title);
    Page<Category> findByCategoryNameContainingIgnoreCase(String keyword, Pageable pageable);
    List<Category> findByParent_ParentId(Integer parentId);
    Page<Category> findByParent_ParentId(Integer parentId, Pageable pageable);
}
