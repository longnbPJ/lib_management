package com.along.library.repository;

import com.along.library.entity.payment.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

@org.springframework.stereotype.Repository
public interface RevenueStatsRepository extends JpaRepository<Payment, Integer> {
    @Query(value = """
        WITH order_summary AS (
            SELECT 
                p.order_id,
                SUM(CASE WHEN p.type = 'deposit' THEN p.amount ELSE 0 END) AS total_deposit,
                SUM(CASE WHEN p.type = 'refund'  THEN p.amount ELSE 0 END) AS total_refund,
                SUM(CASE WHEN p.type = 'fee'     THEN p.amount ELSE 0 END) AS total_fee,
                MAX(p.paid_at) AS last_payment_date
            FROM payment p
            GROUP BY p.order_id
        ),
        order_revenue AS (
            SELECT 
                order_id,
                CASE 
                    WHEN total_refund > 0 THEN total_fee + (total_deposit - total_refund)
                    WHEN total_fee > 0 THEN total_fee
                    ELSE 0
                END AS revenue,
                MONTH(last_payment_date) AS month,
                YEAR(last_payment_date) AS year
            FROM order_summary
            WHERE total_fee > 0 OR total_refund > 0
        )
        
        SELECT 
            m.month AS month,
            COALESCE(SUM(orv.revenue), 0) AS total_revenue,
            COALESCE(COUNT(orv.order_id), 0) AS total_orders
        FROM (
            VALUES (1),(2),(3),(4),(5),(6),(7),(8),(9),(10),(11),(12)
        ) m(month)
        LEFT JOIN order_revenue orv 
            ON orv.month = m.month
            AND orv.year = :year
        GROUP BY m.month
        ORDER BY m.month
    """, nativeQuery = true)
    List<Object[]> getRevenueByYear(@Param("year") int year);
}
