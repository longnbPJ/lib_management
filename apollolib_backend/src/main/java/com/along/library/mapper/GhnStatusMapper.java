package com.along.library.mapper;

import com.along.library.entity.order.BorrowOrderStatus;

public class GhnStatusMapper {

    public static BorrowOrderStatus map(String ghn) {
        return switch (ghn) {

            // GHN hủy
            case "cancel" -> BorrowOrderStatus.cancelled;

            // Nếu GHN có delivered (sách đến tay user)
            case "delivered", "finish" -> BorrowOrderStatus.received;

            // GHN đang giao
            case "picking", "picked", "storing" -> BorrowOrderStatus.approved;

            // GHN trả hàng
            case "return" -> BorrowOrderStatus.returned;

            // Default
            default -> BorrowOrderStatus.approved;
        };
    }
}