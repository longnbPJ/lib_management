package com.along.library.entity.payment;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "vnpay_transaction")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VnpayTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "payment_id", unique = true)
    private Payment payment;

    @Column(name = "vnp_txn_ref", length = 100, unique = true, nullable = false)
    private String vnpTxnRef;

    @Column(name = "vnp_order_info", length = 255)
    private String vnpOrderInfo;

    @Column(name = "vnp_order_type", length = 50)
    @Builder.Default
    private String vnpOrderType = "other";

    @Column(name = "vnp_locale", length = 10)
    @Builder.Default
    private String vnpLocale = "vn";

    @Column(precision = 12, scale = 2, nullable = false)
    private BigDecimal amount;

    @Column(name = "vnp_transaction_no", length = 50)
    private String vnpTransactionNo;

    @Column(name = "vnp_bank_code", length = 20)
    private String vnpBankCode;

    @Column(name = "vnp_bank_tran_no", length = 50)
    private String vnpBankTranNo;

    @Column(name = "vnp_card_type", length = 20)
    private String vnpCardType;

    @Column(name = "vnp_pay_date", length = 20)
    private String vnpPayDate;

    @Column(name = "vnp_response_code", length = 10)
    private String vnpResponseCode;

    @Column(name = "vnp_transaction_status", length = 10)
    private String vnpTransactionStatus;

    @Column(name = "payment_url", length = 2000)
    private String paymentUrl;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    private VnpayTransactionStatus status = VnpayTransactionStatus.pending;

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "expired_at")
    private LocalDateTime expiredAt;

    @Column(name = "paid_at")
    private LocalDateTime paidAt;

    @Column(name = "vnp_secure_hash", length = 256)
    private String vnpSecureHash;

    @Column(name = "vnp_secure_hash_type", length = 20)
    @Builder.Default
    private String vnpSecureHashType = "SHA512";

    @Column(name = "return_data", columnDefinition = "NVARCHAR(MAX)")
    private String returnData;

    @Column(name = "return_received_at")
    private LocalDateTime returnReceivedAt;

    @Column(name = "ipn_data", columnDefinition = "NVARCHAR(MAX)")
    private String ipnData;

    @Column(name = "ipn_received_at")
    private LocalDateTime ipnReceivedAt;

    @Column(name = "ipn_response_code", length = 10)
    private String ipnResponseCode;
}
