package com.along.library.scheduler;


import com.along.library.entity.order.BorrowOrder;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.service.BorrowOrderService;
import com.along.library.service.GhnClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class GhnOrderScheduler {

    private final BorrowOrderRepository borrowOrderRepository;
    private final GhnClient ghnClient;
    private final BorrowOrderService borrowOrderService;

    @Scheduled(fixedDelay = 2 * 60 * 1000) // 5 phút
    public void sync() {

        List<BorrowOrder> orders = borrowOrderRepository
                .findAllByGhnOrderCodeIsNotNull();

        for (BorrowOrder order : orders) {
            try {
                String ghnStatus = ghnClient.getOrderStatus(order.getGhnOrderCode());
                borrowOrderService.handleGhnStatus(order, ghnStatus);

            } catch (Exception e) {
                log.error("Lỗi sync GHN cho đơn {}: {}", order.getOrderId(), e.getMessage());
            }
        }
    }
}
