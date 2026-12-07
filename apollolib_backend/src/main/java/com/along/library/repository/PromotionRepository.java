package com.along.library.repository;

import com.along.library.entity.promotion.Promotion;
import com.along.library.entity.promotion.PromotionStatus;
import com.along.library.entity.promotion.PromotionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
@Repository
public interface PromotionRepository extends JpaRepository<Promotion,Integer> {
    Optional<Promotion> findByCode(String code);
    boolean existsByCode(String code);

    @Query("""
    SELECT p
    FROM Promotion p
    WHERE p.status = :status
      AND p.type = :type
      AND p.quantity > p.usedQuantity
      AND p.startDate <= CURRENT_TIMESTAMP
      AND p.endDate >= CURRENT_TIMESTAMP
""")
    List<Promotion> findActiveAvailablePromotions(
            @Param("status") PromotionStatus status,
            @Param("type") PromotionType type
    );


}
