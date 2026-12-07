package com.along.library.service.impl;

import com.along.library.dto.request.GhnCreateOrderRequest;
import com.along.library.dto.request.OnlineOrderRequest;
import com.along.library.dto.request.payment.CreatePaymentRequest;
import com.along.library.dto.response.GhnCreateOrderResponse;
import com.along.library.dto.response.OnlineOrderResponse;
import com.along.library.dto.response.payment.VnpayCreateResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.entity.delivery.GhnItem;
import com.along.library.entity.order.*;
import com.along.library.entity.payment.PaymentMethod;
import com.along.library.entity.payment.PaymentStatus;
import com.along.library.entity.payment.PaymentType;
import com.along.library.repository.*;
import com.along.library.entity.order.*;
import com.along.library.entity.payment.Payment;
import com.along.library.entity.promotion.Promotion;
import com.along.library.entity.promotion.PromotionStatus;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.*;
import com.along.library.service.GhnService;
import com.along.library.configuration.GhnProperties;
import com.along.library.service.OnlineOrderService;
import com.along.library.service.VnpayService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OnlineOrderServiceImpl implements OnlineOrderService {

    private final BorrowOrderRepository borrowOrderRepository;
    private final BorrowOrderDetailRepository detailRepository;
    private final AccountRepository accountRepository;
    private final BookCopyRepository bookCopyRepository;
    private final PromotionRepository promotionRepository;
    private final SettingRepository settingRepository;
    private final PaymentRepository paymentRepository;
    private final VnpayService vnpayService;
    private final GhnService ghnService;
    private final GhnProperties ghnProperties;
    private final BorrowOrderShippingRepository borrowOrderShippingRepository;
    @Override
    @Transactional
    public OnlineOrderResponse createOnlineOrder(OnlineOrderRequest req) {

        Account borrower = accountRepository.findById(req.getBorrowerId())
                .orElseThrow(() -> new RuntimeException("Borrower not found"));

        Account creator = accountRepository.findById(req.getCreatedById())
                .orElseThrow(() -> new RuntimeException("Creator not found"));

        Promotion promo = null;
        if (req.getPromotionId() != null) {
            promo = promotionRepository.findById(req.getPromotionId())
                    .orElseThrow(() -> new RuntimeException("Promotion not found"));
        }

        // === 1. Tạo BorrowOrder (CHƯA GHN) ===
        BorrowOrder order = new BorrowOrder();
        order.setBorrower(borrower);
        order.setCreatedBy(creator);
        order.setPromotion(promo);

        order.setNote(req.getNote());
        order.setDeliveryAddress(req.getDeliveryAddress());
        order.setReceiverName(req.getReceiverName());
        order.setReceiverPhone(req.getReceiverPhone());
        order.setShippingFee(req.getShippingFee());

        order.setBorrowOrderDeliveryMethod(BorrowOrderDeliveryMethod.delivery);
        order.setBorrowOrderType(BorrowOrderType.borrow);
        order.setOrderStatus(BorrowOrderStatus.pending);   // Librarian duyệt sau
        order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.unpaid);

        order.setBorrowDate(req.getBorrowDate().atStartOfDay());
        order.setReturnDeadline(req.getReturnDeadline().atStartOfDay());
        order.setFeeStartDate(req.getFeeStartDate().atStartOfDay());

        order.setBaseFee(req.getBaseFee());
        order.setDepositAmount(req.getDepositAmount());
        order.setTotalAmount(req.getTotalAmount());
        order.setExtraFeePerDay(req.getExtraFeePerDay());
        order.setExtraFeeTotal(BigDecimal.ZERO);

        BorrowOrder savedOrder = borrowOrderRepository.save(order);

        // === 2. Lưu bảng borrow_order_shipping ===
        BorrowOrderShipping sh = new BorrowOrderShipping();
        sh.setOrder(savedOrder);
        sh.setToDistrictId(req.getToDistrictId());
        sh.setToWardCode(req.getToWardCode());
        sh.setFromDistrictId(ghnProperties.getFromDistrictId());
        sh.setFromWardCode(ghnProperties.getFromWardCode());
        sh.setServiceId(req.getServiceId());
        sh.setWeight(req.getWeight());
        sh.setLength(req.getLength());
        sh.setWidth(req.getWidth());
        sh.setHeight(req.getHeight());

        borrowOrderShippingRepository.save(sh);

        // === 3. Tạo Payment COD ===
        Payment payment = Payment.builder()
                .order(savedOrder)
                .amount(savedOrder.getTotalAmount())
                .type(PaymentType.deposit)
                .status(PaymentStatus.pending)
                .paymentMethod(PaymentMethod.cod)
                .description("Thanh toán COD cho đơn #" + savedOrder.getOrderId())
                .transactionCode("COD-PENDING-" + System.currentTimeMillis())
                .createdAt(LocalDateTime.now())
                .build();

        paymentRepository.save(payment);

        // === 4. Lưu details ===
        for (OnlineOrderRequest.ItemRequest i : req.getItems()) {
            BookCopy copy = bookCopyRepository.findById(i.getCopyId())
                    .orElseThrow(() -> new RuntimeException("Copy not found"));

            copy.setStatus(BookCopyStatus.borrowed);
            bookCopyRepository.save(copy);

            BorrowOrderDetail d = new BorrowOrderDetail();
            d.setId(new BorrowOrderDetailId(savedOrder.getOrderId(), copy.getBookCopyId()));
            d.setOrder(savedOrder);
            d.setCopy(copy);
            d.setBorrowBookCopyCondition(i.getCondition());
            d.setReturnedDate(req.getReturnDeadline().atTime(23, 59));
            d.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.borrowed);
            d.setPriceAtTime(i.getPriceAtTime());
            d.setBorrowedDate(LocalDateTime.now());
            savedOrder.getDetails().add(d);
        }

        borrowOrderRepository.save(savedOrder);
// === Update promotion usage ===
        if (promo != null) {
            // Tăng số lượt sử dụng
            promo.setUsedQuantity(promo.getUsedQuantity() + 1);

            // Giảm số lượng còn lại
            if (promo.getQuantity() != null && promo.getQuantity() > 0) {
                promo.setQuantity(promo.getQuantity() - 1);
            }

            // Nếu quantity = 0 → hết mã → inactive
            if (promo.getQuantity() != null && promo.getQuantity() <= 0) {
                promo.setStatus(PromotionStatus.inactive);
            }

            promotionRepository.save(promo);
        }

        // === 5. Response ===
        OnlineOrderResponse res = new OnlineOrderResponse();
        res.setOrderId(savedOrder.getOrderId());
        res.setMessage("Tạo đơn online thành công (chưa gọi GHN)");

        return res;
    }

    @Override
    @Transactional
    public OnlineOrderResponse createOnlineOrderWithPayment(
            OnlineOrderRequest req,
            HttpServletRequest httpRequest) {

        // ===== 1. Load borrower + creator =====
        Account borrower = accountRepository.findById(req.getBorrowerId())
                .orElseThrow(() -> new RuntimeException("Borrower not found"));

        Account creator = accountRepository.findById(req.getCreatedById())
                .orElseThrow(() -> new RuntimeException("Creator not found"));

        Promotion promo = null;
        if (req.getPromotionId() != null) {
            promo = promotionRepository.findById(req.getPromotionId())
                    .orElseThrow(() -> new RuntimeException("Promotion not found"));
        }

        // ===== 2. Tạo borrow_order (CHƯA GHN) =====
        BorrowOrder order = new BorrowOrder();
        order.setBorrower(borrower);
        order.setCreatedBy(creator);
        order.setPromotion(promo);

        order.setNote(req.getNote());
        order.setDeliveryAddress(req.getDeliveryAddress());
        order.setReceiverName(req.getReceiverName());
        order.setReceiverPhone(req.getReceiverPhone());
        order.setShippingFee(req.getShippingFee());

        order.setBorrowOrderDeliveryMethod(BorrowOrderDeliveryMethod.delivery);
        order.setBorrowOrderType(BorrowOrderType.borrow);
        order.setOrderStatus(BorrowOrderStatus.pending);
        order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.unpaid);

        order.setBorrowDate(req.getBorrowDate().atStartOfDay());
        order.setReturnDeadline(req.getReturnDeadline().atStartOfDay());
        order.setFeeStartDate(req.getFeeStartDate().atStartOfDay());

        order.setBaseFee(req.getBaseFee());
        order.setDepositAmount(req.getDepositAmount());
        order.setTotalAmount(req.getTotalAmount());
        order.setExtraFeePerDay(req.getExtraFeePerDay());
        order.setExtraFeeTotal(BigDecimal.ZERO);

        BorrowOrder savedOrder = borrowOrderRepository.save(order);

        // ===== 3. Lưu bảng borrow_order_shipping =====
        BorrowOrderShipping sh = new BorrowOrderShipping();
        sh.setOrder(savedOrder);
        sh.setToDistrictId(req.getToDistrictId());
        sh.setToWardCode(req.getToWardCode());
        sh.setFromDistrictId(ghnProperties.getFromDistrictId());
        sh.setFromWardCode(ghnProperties.getFromWardCode());
        sh.setServiceId(req.getServiceId());
        sh.setWeight(req.getWeight());
        sh.setLength(req.getLength());
        sh.setWidth(req.getWidth());
        sh.setHeight(req.getHeight());

        borrowOrderShippingRepository.save(sh);

        // ===== 4. CREATE PAYMENT (VNPay) =====
        CreatePaymentRequest paymentReq = CreatePaymentRequest.builder()
                .orderId(savedOrder.getOrderId())
                .amount(savedOrder.getTotalAmount())
                .type(PaymentType.deposit)
                .description("Thanh toán VNPay cho đơn #" + savedOrder.getOrderId())
                .language("vn")
                .build();

        VnpayCreateResponse pay = vnpayService.createPayment(paymentReq, httpRequest);

        // ===== 5. SAVE DETAILS =====
        for (OnlineOrderRequest.ItemRequest i : req.getItems()) {

            BookCopy copy = bookCopyRepository.findById(i.getCopyId())
                    .orElseThrow(() -> new RuntimeException("Copy not found"));

            copy.setStatus(BookCopyStatus.borrowed);
            bookCopyRepository.save(copy);

            BorrowOrderDetail detail = new BorrowOrderDetail();
            detail.setId(new BorrowOrderDetailId(savedOrder.getOrderId(), copy.getBookCopyId()));
            detail.setOrder(savedOrder);
            detail.setCopy(copy);
            detail.setBorrowBookCopyCondition(i.getCondition());
            detail.setReturnedDate(req.getReturnDeadline().atTime(23, 59));
            detail.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.borrowed);
            detail.setPriceAtTime(i.getPriceAtTime());
            detail.setBorrowedDate(LocalDateTime.now());
            savedOrder.getDetails().add(detail);
        }

        borrowOrderRepository.save(savedOrder);
// === Update promotion usage ===
        if (promo != null) {
            // Tăng số lượt sử dụng
            promo.setUsedQuantity(promo.getUsedQuantity() + 1);

            // Giảm số lượng còn lại
            if (promo.getQuantity() != null && promo.getQuantity() > 0) {
                promo.setQuantity(promo.getQuantity() - 1);
            }

            // Nếu quantity = 0 → hết mã → inactive
            if (promo.getQuantity() != null && promo.getQuantity() <= 0) {
                promo.setStatus(PromotionStatus.inactive);
            }

            promotionRepository.save(promo);
        }

        // ===== 6. RESPONSE =====
        OnlineOrderResponse res = new OnlineOrderResponse();
        res.setOrderId(savedOrder.getOrderId());
        res.setPaymentId(pay.getPaymentId());
        res.setVnpTxnRef(pay.getVnpTxnRef());
        res.setPaymentUrl(pay.getPaymentUrl());
        res.setPaymentExpiredAt(pay.getExpiredAt());
        res.setMessage("Tạo đơn online thành công (VNPay) - Chưa tạo GHN");

        return res;
    }

    @Override
    @Transactional
    public BorrowOrder approveOrder(Integer orderId) {

        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        // Chỉ cho approve khi đang pending
        if (!order.getOrderStatus().equals(BorrowOrderStatus.pending)) {
            throw new RuntimeException("Order not in pending state");
        }

        // === 1. Lấy payment của order ===
        Payment payment = paymentRepository.findByOrder_OrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        // === 2. Xác định payment_type_id cho GHN ===
        int ghnPaymentTypeId;
        if (payment.getPaymentMethod() == PaymentMethod.vnpay) {
            ghnPaymentTypeId = 1;   // prepaid
        } else {
            ghnPaymentTypeId = 2;   // COD
        }

        // === 3. Lấy shipping info ===
        BorrowOrderShipping sh = borrowOrderShippingRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Shipping info not found"));

        // === 4. Build GHN request ===
        GhnCreateOrderRequest ghnReq = GhnCreateOrderRequest.builder()
                .payment_type_id(ghnPaymentTypeId)
                .required_note("KHONGCHOXEMHANG")

                .from_district_id(sh.getFromDistrictId())
                .from_ward_code(sh.getFromWardCode())

                .to_name(order.getReceiverName())
                .to_phone(order.getReceiverPhone())
                .to_address(order.getDeliveryAddress())
                .to_district_id(sh.getToDistrictId())
                .to_ward_code(sh.getToWardCode())

                .service_id(sh.getServiceId())
                .weight(sh.getWeight())
                .length(sh.getLength())
                .width(sh.getWidth())
                .height(sh.getHeight())

                .content("Sach muon tu ApolloLib")
                .items(List.of(new GhnItem("Sach", 1)))
                .build();

        // === 5. Call GHN ===
        GhnCreateOrderResponse ghnRes = ghnService.createShippingOrder(ghnReq);

        if (ghnRes == null || ghnRes.getCode() != 200) {
            throw new RuntimeException("GHN tạo đơn thất bại");
        }

        // === 6. Lưu tracking code ===
        order.setGhnOrderCode(ghnRes.getData().getOrder_code());

        // === 7. Set order_status theo order_type ===
        if (order.getBorrowOrderType() == BorrowOrderType.borrow) {
            // Đơn mượn sách
            order.setOrderStatus(BorrowOrderStatus.approved);
        } else if (order.getBorrowOrderType() == BorrowOrderType.buy) {
            // Đơn mua sách
            order.setOrderStatus(BorrowOrderStatus.bought);
        } else {
            // Nếu sau này có loại khác mà quên handle
            throw new RuntimeException("Unsupported order type: " + order.getBorrowOrderType());
        }

        // === 7. Set order_status theo order_type ===
        if (order.getBorrowOrderType() == BorrowOrderType.borrow) {
            // Đơn mượn sách
            order.setOrderStatus(BorrowOrderStatus.approved);
        } else if (order.getBorrowOrderType() == BorrowOrderType.buy) {
            // Đơn mua sách
            order.setOrderStatus(BorrowOrderStatus.bought);
        } else {
            // Nếu sau này có loại khác mà quên handle
            throw new RuntimeException("Unsupported order type: " + order.getBorrowOrderType());
        }
        return borrowOrderRepository.save(order);
    }
    @Override
    @Transactional
    public void cancelOrder(Integer orderId) {

        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new AppException(ErrorCode.ORDER_NOT_FOUND));

        // 1. Chỉ cho hủy đơn pending
        if (!order.getOrderStatus().equals(BorrowOrderStatus.pending)) {
            throw new AppException(ErrorCode.CANNOT_CANCEL_ORDER);
        }

        // 2. Cập nhật trạng thái đơn
        order.setOrderStatus(BorrowOrderStatus.cancelled);

        borrowOrderRepository.save(order);

        // 3. Release book copies (nếu bạn muốn mở lại trạng thái sách)
        List<BorrowOrderDetail> details =
                detailRepository.findByOrder(order);

        for (BorrowOrderDetail d : details) {
            BookCopy copy = d.getCopy();
            if (copy != null) {
                copy.setStatus(BookCopyStatus.available);  // mở khóa lại sách
                bookCopyRepository.save(copy);
            }
        }
        Optional<Payment> optional = paymentRepository.findByOrder_OrderId(orderId);

        optional.ifPresent(p -> {
            if (p.getStatus() == PaymentStatus.pending) {
                p.setStatus(PaymentStatus.cancelled);
                paymentRepository.save(p);
            }
        });
    }
}
