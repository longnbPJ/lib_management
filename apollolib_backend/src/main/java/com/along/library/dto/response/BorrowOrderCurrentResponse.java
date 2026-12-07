package com.along.library.dto.response;
import com.along.library.entity.order.BorrowOrderStatus;
import com.along.library.entity.order.BorrowOrderType;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class BorrowOrderCurrentResponse {
    private Integer orderId;
    private LocalDateTime borrowDate;
    private LocalDateTime actualReturnDate;
    private LocalDateTime feeStartDate;
    private LocalDateTime returnDeadline;
    private BigDecimal baseFee;
    private BigDecimal extraFeePerDay;
    private BigDecimal depositAmount;
    private BigDecimal totalAmount;
    private String note;
    private String deliveryAddress;
    private String receiverName;
    private String receiverPhone;
    private BigDecimal shippingFee;
    private BorrowOrderType orderType;
    private BorrowOrderStatus orderStatus;
    private String ghnOrderCode;
    private List<BorrowedBookItemResponse> books;
    private BigDecimal refundAmount;
}
