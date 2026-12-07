package com.along.library.dto.response;

import com.along.library.entity.order.BorrowOrderStatus;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class BorrowOrderResponse {

    private Integer orderId;

    private String borrowerName;
    private String borrowerPhone;
    private String borrowerEmail;

    private String createdByName;

    private LocalDateTime borrowDate;
    private LocalDateTime feeStartDate;
    private LocalDateTime returnDeadline;
    private LocalDateTime actualReturnDate;

    private BorrowOrderStatus orderStatus;

    private BigDecimal depositAmount;
    private BigDecimal baseFee;
    private BigDecimal rentFee;
    private BigDecimal discountPercent;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private BigDecimal extraFeeTotal;
    private BigDecimal extraFeePerDay;
    private BigDecimal shippingFee;
    private String ghnOrderCode;
    private int totalCopies;
    private String promotionCode;

    private List<BookCopyItem> copies;
    private Boolean hasPendingRefund;

    @Data
    @Builder
    public static class BookCopyItem {
        private Integer copyId;
        private String isbn;
        private String bookName;
        private String copyCode;
        private BigDecimal finalPrice;
        private BigDecimal bookCopyCondition;
        private BigDecimal returnBookCopyCondition;
        private BigDecimal priceAtTime;
    }
}

