package com.along.library.dto.response;

import com.along.library.entity.order.BorrowOrderStatus;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Builder
@Data
public class OfflineOrderResponse {

    private Integer orderId;

    private Integer borrowerId;
    private String borrowerName;
    private String borrowerPhone;
    private String borrowerEmail;

    private Integer createdById;
    private String createdByName;

    private LocalDateTime borrowDate;
    private LocalDateTime feeStartDate;
    private LocalDateTime returnDeadline;

    private BorrowOrderStatus orderStatus;

    private BigDecimal depositAmount;
    private BigDecimal baseFee;
    private BigDecimal rentFee;
    private BigDecimal discountPercent;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private BigDecimal extraFeeTotal;
    private BigDecimal extraFeePerDay;
    private String promotionCode;

    private List<BookCopyItem> copies;

    // ===== THÊM MỚI: VNPay fields =====
    private Integer paymentId;
    private String vnpTxnRef;
    private String paymentUrl;
    private LocalDateTime paymentExpiredAt;
    // ===================================

    @Data
    @Builder
    public static class BookCopyItem {
        private Long copyId;
        private String isbn;
        private String bookName;
        private String copyCode;
        private BigDecimal finalPrice;
        private BigDecimal bookCopyCondition;
    }
}