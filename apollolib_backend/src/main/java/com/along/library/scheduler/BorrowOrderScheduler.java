package com.along.library.scheduler;

import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderDetail;
import com.along.library.entity.order.BorrowOrderDetailStatus;
import com.along.library.entity.order.BorrowOrderStatus;
import com.along.library.repository.BorrowOrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class BorrowOrderScheduler {

    private final BorrowOrderRepository borrowOrderRepository;

    @Transactional
    @Scheduled(cron = "0/30 * * * * *")
    public void autoMarkOverdue() {

        System.out.println("Scheduler running at: " + LocalDateTime.now());

        LocalDateTime now = LocalDateTime.now();

        List<BorrowOrder> orders =
                borrowOrderRepository.findAllByOrderStatus(BorrowOrderStatus.approved);

        for (BorrowOrder order : orders) {

            LocalDateTime deadline = order.getReturnDeadline();
            if (deadline == null) continue;

            if (now.isAfter(deadline)) {

                order.setOrderStatus(BorrowOrderStatus.overdue);

                if (order.getDetails() != null) {
                    for (BorrowOrderDetail detail : order.getDetails()) {

                        detail.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.lost);
                        detail.setReturnedDate(null);
                        detail.setReturnBookCopyCondition(BigDecimal.ZERO);
                        BookCopy copy = detail.getCopy();
                        copy.setStatus(BookCopyStatus.lost);
                        copy.setBookCopyCondition(detail.getReturnBookCopyCondition());
                    }
                }
            }
        }

        borrowOrderRepository.saveAll(orders);
    }
}
