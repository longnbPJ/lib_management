package com.along.library.repository;

import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderDetail;
import com.along.library.entity.order.BorrowOrderDetailId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BorrowOrderDetailRepository extends JpaRepository<BorrowOrderDetail, BorrowOrderDetailId> {

    // Kiem tra: 1 account da tung muon bat ky ban sao nao cua cuon sach nay chua
    boolean existsByOrder_Borrower_AccountIdAndCopy_Book_BookId(
            Integer accountId,
            Integer bookId
    );
    List<BorrowOrderDetail> findByOrder_OrderId(Integer orderId);
    List<BorrowOrderDetail> findByOrder(BorrowOrder order);

}
