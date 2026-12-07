package com.along.library.dto.request;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class OnlineOrderRequest {

    // ---- USER & ORDER INFO ----
    private Integer borrowerId;
    private Integer createdById;

    private String receiverName;
    private String receiverPhone;
    private String deliveryAddress;  // FE tự nối: số nhà + ward + district + province
    private String note;

    private String deliveryMethod;   // shipping
    private String orderType;        // borrow
    private String paymentMethod;

    private LocalDate borrowDate;
    private LocalDate returnDeadline;
    private LocalDate feeStartDate;

    // ---- FEE ----
    private BigDecimal baseFee;
    private BigDecimal depositAmount;
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;
    private BigDecimal extraFeePerDay;

    private Integer promotionId;

    // ---- GHN REQUIRED FIELDS ----
    private Integer toDistrictId;   // GHN bắt buộc
    private String toWardCode;      // GHN bắt buộc
    private Integer fromDistrictId;   // GHN bắt buộc
    private String fromWardCode;      // GHN bắt buộc
    private Integer serviceId;      // FE đã gọi API GHN service -> lấy được
    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;

    private List<ItemRequest> items;

    @Data
    public static class ItemRequest {
        private Integer copyId;
        private Integer quantity;
        private BigDecimal condition;
        private BigDecimal priceAtTime;
    }
}
