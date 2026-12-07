package com.along.library.dto.request;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OnlineOrderBuyRequest {

    // Người mua
    private Integer buyerId;
    private Integer createdById;

    private String note;
    private Integer promotionId;

    // Địa chỉ giao hàng
    private String deliveryAddress;
    private String receiverName;
    private String receiverPhone;

    // GHN shipping info
    private Integer toDistrictId;
    private String toWardCode;
    private Integer fromDistrictId;
    private String fromWardCode;
    private Integer serviceId;

    // Kích thước gói hàng
    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;

    // Tiền
    private BigDecimal shippingFee;
    private BigDecimal totalAmount;
    private LocalDateTime borrowDate;
    private List<ItemRequest> items;

    @Data
    public static class ItemRequest {
        private Integer copyId;            // copy cụ thể mà user mua
        private BigDecimal priceAtTime;    // giá bán tại thời điểm mua
        private BigDecimal condition;          // tình trạng sách: 1.0, 0.9, 0.7...
    }
}
