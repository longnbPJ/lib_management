package com.along.library.service.impl;

import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.entity.order.*;
import com.along.library.repository.BookCopyRepository;
import com.along.library.repository.BorrowOrderDetailRepository;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.entity.order.*;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.*;
import com.along.library.service.ReservedOrderService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReservedOrderServiceImpl implements ReservedOrderService {

    private final BorrowOrderRepository borrowOrderRepository;
    private final BorrowOrderDetailRepository detailRepository;
    private final BookCopyRepository bookCopyRepository;

    @Override
    @Transactional
    public void finalizeReservedOrder(Integer orderId) {
        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        // Nếu đã paid rồi thì không làm gì thêm
        if (order.getBorrowOrderPaymentStatus() == BorrowOrderPaymentStatus.paid) {
            return;
        }

        // Chỉ cập nhật trạng thái thanh toán
        order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.paid);

        // PHÂN BIỆT OFFLINE vs ONLINE
        if (order.getBorrowOrderDeliveryMethod() == BorrowOrderDeliveryMethod.pickup) {
            // OFFLINE: giữ nguyên approved/bought do buildOrder set sẵn
            // Không đổi orderStatus, không đổi detail/copy
            // (offline cash/vnpay tại quầy đều vào đây)
        } else {
            // ONLINE: thanh toán xong vẫn pending chờ librarian duyệt/giao hàng
            order.setOrderStatus(BorrowOrderStatus.pending);

            // Không đổi detail/copy ở bước thanh toán online
        }

        borrowOrderRepository.save(order);
    }



    @Override
    @Transactional
    public void releaseReservedOrder(Integer orderId) {
        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        if (order.getBorrowOrderPaymentStatus() == BorrowOrderPaymentStatus.paid) return;

        order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.failed);
        order.setOrderStatus(BorrowOrderStatus.cancelled);

        if (order.getDetails() != null) {
            for (BorrowOrderDetail d : order.getDetails()) {
                BookCopy copy = d.getCopy();
                d.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.cancelled);

                if (copy != null) {
                    copy.setStatus(BookCopyStatus.available);
                }
            }
            detailRepository.saveAll(order.getDetails());
            bookCopyRepository.saveAll(
                    order.getDetails().stream()
                            .map(BorrowOrderDetail::getCopy)
                            .filter(c -> c != null)
                            .toList()
            );
        }

        borrowOrderRepository.save(order);
    }
}
