package com.along.library.entity.order;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "borrow_order_shipping")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class BorrowOrderShipping {

    @Id
    private Integer orderId;

    @OneToOne
    @MapsId
    @JoinColumn(name = "order_id")
    private BorrowOrder order;

    private Integer toDistrictId;
    private String toWardCode;
    private Integer fromDistrictId;
    private String fromWardCode;
    private Integer serviceId;

    private Integer weight;
    private Integer length;
    private Integer width;
    private Integer height;
}
