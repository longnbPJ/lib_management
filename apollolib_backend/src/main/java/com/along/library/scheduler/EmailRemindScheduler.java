package com.along.library.scheduler;

import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.order.BorrowOrderStatus;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.service.email.EmailRemindService;
import com.along.library.util.NtpTimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
public class EmailRemindScheduler {

    private final BorrowOrderRepository borrowOrderRepository;
    private final EmailRemindService emailRemindService;
    private final NtpTimeService ntpTimeService;

    @Scheduled(cron = "0 0 18 * * *")
    public void sendBorrowOrderReminds() {
        LocalDateTime now = ntpTimeService.now();
        LocalDate today = now.toLocalDate();

        List<BorrowOrder> orders =
                borrowOrderRepository.findAllByOrderStatus(BorrowOrderStatus.approved);

        for (BorrowOrder order : orders) {
            LocalDateTime feeStart = order.getFeeStartDate();
            LocalDateTime deadline = order.getReturnDeadline();

            if (feeStart == null || deadline == null) continue;

            if (feeStart.toLocalDate().isEqual(today)) {
                emailRemindService.sendFeeStartRemind(order);
            }

            LocalDate preStart = deadline.toLocalDate().minusDays(10);
            if (!today.isBefore(preStart) && !today.isAfter(deadline.toLocalDate())) {
                emailRemindService.sendPreDeadlineRemind(order);
            }
        }
    }
}
