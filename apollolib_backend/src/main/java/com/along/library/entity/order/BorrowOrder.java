package com.along.library.entity.order;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.along.library.entity.payment.Payment;
import com.along.library.entity.promotion.Promotion;
import com.along.library.entity.account.Account;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "borrow_order")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BorrowOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "order_id")
    private Integer orderId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "borrower_id")
    private Account borrower;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by")
    private Account createdBy;

    @ManyToOne
    @JoinColumn(name = "promotion_id")
    private Promotion promotion;

    @Column(name = "borrow_date")
    private LocalDateTime borrowDate;

    @Column(name = "actual_return_date")
    private LocalDateTime actualReturnDate;

    @Column(name = "fee_start_date")
    private LocalDateTime feeStartDate;

    @Column(name = "return_deadline")
    private LocalDateTime returnDeadline;

    @Column(name = "base_fee")
    private BigDecimal baseFee;

    @Column(name = "extra_fee_per_day")
    private BigDecimal extraFeePerDay;

    @Column(name = "shipping_fee")
    private BigDecimal shippingFee;

    @Enumerated(EnumType.STRING)
    @Column(name = "delivery_method")
    private BorrowOrderDeliveryMethod borrowOrderDeliveryMethod;

    @Enumerated(EnumType.STRING)
    @Column(name = "order_status", nullable = false)
    private BorrowOrderStatus orderStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status")
    private BorrowOrderPaymentStatus borrowOrderPaymentStatus = BorrowOrderPaymentStatus.unpaid;

    @Column(name = "extra_fee_total")
    private BigDecimal extraFeeTotal;

    @Column(name = "deposit_amount")
    private BigDecimal depositAmount;

    @Column(name = "total_amount")
    private BigDecimal totalAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "order_type", nullable = false)
    private BorrowOrderType borrowOrderType;

    @Column(name = "note", length = 500)
    private String note;

    @Column(name = "delivery_address", length = 255)
    private String deliveryAddress;

    @Column(name = "receiver_name")
    private String receiverName;

    @Column(name = "receiver_phone")
    private String receiverPhone;

    @Column(name = "ghn_order_code")
    private String ghnOrderCode;
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<BorrowOrderDetail> details = new ArrayList<>();

    @OneToMany(mappedBy = "order")
    @JsonManagedReference
    private List<Payment> payments = new ArrayList<>();
}
