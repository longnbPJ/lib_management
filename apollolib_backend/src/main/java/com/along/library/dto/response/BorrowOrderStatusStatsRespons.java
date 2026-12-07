package com.along.library.dto.response;

import com.along.library.entity.order.BorrowOrderStatus;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class BorrowOrderStatusStatsRespons {
    private BorrowOrderStatus status;
    private Long count;
}
