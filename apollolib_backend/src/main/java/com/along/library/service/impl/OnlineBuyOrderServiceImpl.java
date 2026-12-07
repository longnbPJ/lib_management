package com.along.library.service.impl;

import com.along.library.dto.request.GhnCreateOrderRequest;
import com.along.library.dto.request.OnlineOrderBuyRequest;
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
import com.along.library.repository.*;
import com.along.library.service.GhnService;
import com.along.library.configuration.GhnProperties;
import com.along.library.service.VnpayService;
import com.along.library.service.OnlineBuyOrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OnlineBuyOrderServiceImpl implements OnlineBuyOrderService {

    private final BorrowOrderRepository borrowOrderRepository; // dùng chung table
    private final BorrowOrderDetailRepository detailRepository;
    private final AccountRepository accountRepository;
    private final BookCopyRepository bookCopyRepository;
    private final PromotionRepository promotionRepository;
    private final PaymentRepository paymentRepository;
    private final BorrowOrderShippingRepository borrowOrderShippingRepository;
    private final VnpayService vnpayService;
    private final GhnService ghnService;
    private final GhnProperties ghnProperties;

    // ============================================================
    // 1. TẠO ĐƠN MUA ONLINE (COD)
    // ============================================================
    @Override
    @Transactional
    public OnlineOrderResponse createOnlineBuyOrder(OnlineOrderBuyRequest req) {

        Account buyer = accountRepository.findById(req.getBuyerId())
                .orElseThrow(() -> new RuntimeException("Buyer not found"));

        Account creator = accountRepository.findById(req.getCreatedById())
                .orElseThrow(() -> new RuntimeException("Creator not found"));

        Promotion promo = null;
        if (req.getPromotionId() != null) {
            promo = promotionRepository.findById(req.getPromotionId())
                    .orElseThrow(() -> new RuntimeException("Promotion not found"));
        }

        // === 1. Tạo BorrowOrder dạng BUY ===
        BorrowOrder order = new BorrowOrder();
        order.setBorrower(buyer);
        order.setCreatedBy(creator);
        order.setPromotion(promo);

        order.setNote(req.getNote());
        order.setDeliveryAddress(req.getDeliveryAddress());
        order.setReceiverName(req.getReceiverName());
        order.setReceiverPhone(req.getReceiverPhone());
        order.setShippingFee(req.getShippingFee());

        order.setBorrowOrderDeliveryMethod(BorrowOrderDeliveryMethod.delivery);
        order.setBorrowOrderType(BorrowOrderType.buy);   // MUA SÁCH
        order.setOrderStatus(BorrowOrderStatus.pending);
        order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.unpaid);

        order.setBaseFee(BigDecimal.ZERO);
        order.setDepositAmount(BigDecimal.ZERO);
        order.setExtraFeePerDay(BigDecimal.ZERO);
        order.setExtraFeeTotal(BigDecimal.ZERO);
        order.setBorrowDate(req.getBorrowDate());
        order.setReturnDeadline(null);
        order.setFeeStartDate(null);

        order.setTotalAmount(req.getTotalAmount());

        BorrowOrder savedOrder = borrowOrderRepository.save(order);

        // === 2. Lưu bảng shipping ===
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

        // === 3. Tạo PAYMENT COD ===
        Payment payment = Payment.builder()
                .order(savedOrder)
                .amount(savedOrder.getTotalAmount())
                .type(PaymentType.fee)
                .status(PaymentStatus.pending)
                .paymentMethod(PaymentMethod.cod)
                .description("Thanh toán COD đơn mua #" + savedOrder.getOrderId())
                .transactionCode("COD-PENDING-" + System.currentTimeMillis())
                .createdAt(LocalDateTime.now())
                .build();

        paymentRepository.save(payment);

        // === 4. Lưu Chi tiết ===
        for (OnlineOrderBuyRequest.ItemRequest i : req.getItems()) {

            BookCopy copy = bookCopyRepository.findById(i.getCopyId())
                    .orElseThrow(() -> new RuntimeException("Copy not found"));

            copy.setStatus(BookCopyStatus.sold);
            bookCopyRepository.save(copy);

            BorrowOrderDetail d = new BorrowOrderDetail();
            d.setId(new BorrowOrderDetailId(savedOrder.getOrderId(), copy.getBookCopyId()));
            d.setOrder(savedOrder);
            d.setCopy(copy);
            d.setBorrowBookCopyCondition(i.getCondition());
            d.setReturnedDate(null);
            d.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.sold);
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
        res.setMessage("Tạo đơn mua thành công (COD)");

        return res;
    }


    // ============================================================
    // 2. TẠO ĐƠN MUA ONLINE (VNPAY)
    // ============================================================
    @Override
    @Transactional
    public OnlineOrderResponse createOnlineBuyOrderWithPayment(
            OnlineOrderBuyRequest req,
            HttpServletRequest httpRequest) {

        Account buyer = accountRepository.findById(req.getBuyerId())
                .orElseThrow(() -> new RuntimeException("Buyer not found"));

        Account creator = accountRepository.findById(req.getCreatedById())
                .orElseThrow(() -> new RuntimeException("Creator not found"));

        Promotion promo = null;
        if (req.getPromotionId() != null) {
            promo = promotionRepository.findById(req.getPromotionId())
                    .orElseThrow(() -> new RuntimeException("Promotion not found"));
        }

        // === 1. ORDER TYPE = BUY ===
        BorrowOrder order = new BorrowOrder();
        order.setBorrower(buyer);
        order.setCreatedBy(creator);
        order.setPromotion(promo);

        order.setNote(req.getNote());
        order.setDeliveryAddress(req.getDeliveryAddress());
        order.setReceiverName(req.getReceiverName());
        order.setReceiverPhone(req.getReceiverPhone());
        order.setShippingFee(req.getShippingFee());

        order.setBorrowOrderDeliveryMethod(BorrowOrderDeliveryMethod.delivery);
        order.setBorrowOrderType(BorrowOrderType.buy);
        order.setOrderStatus(BorrowOrderStatus.pending);
        order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.unpaid);

        order.setBaseFee(BigDecimal.ZERO);
        order.setDepositAmount(BigDecimal.ZERO);
        order.setExtraFeePerDay(BigDecimal.ZERO);
        order.setExtraFeeTotal(BigDecimal.ZERO);
        order.setBorrowDate(req.getBorrowDate());
        order.setReturnDeadline(null);
        order.setFeeStartDate(null);

        order.setTotalAmount(req.getTotalAmount());

        BorrowOrder savedOrder = borrowOrderRepository.save(order);

        // === 2. SHIPPING ===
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

        // === 3. PAYMENT = VNPAY ===
        CreatePaymentRequest paymentReq = CreatePaymentRequest.builder()
                .orderId(savedOrder.getOrderId())
                .amount(savedOrder.getTotalAmount())
                .type(PaymentType.fee)
                .description("Thanh toán VNPay đơn mua #" + savedOrder.getOrderId())
                .language("vn")
                .build();

        VnpayCreateResponse pay = vnpayService.createPayment(paymentReq, httpRequest);

        // === 4. DETAILS ===
        for (OnlineOrderBuyRequest.ItemRequest i : req.getItems()) {

            BookCopy copy = bookCopyRepository.findById(i.getCopyId())
                    .orElseThrow(() -> new RuntimeException("Copy not found"));

            copy.setStatus(BookCopyStatus.sold);
            bookCopyRepository.save(copy);

            BorrowOrderDetail d = new BorrowOrderDetail();
            d.setId(new BorrowOrderDetailId(savedOrder.getOrderId(), copy.getBookCopyId()));
            d.setOrder(savedOrder);
            d.setCopy(copy);
            d.setBorrowBookCopyCondition(i.getCondition());
            d.setReturnedDate(null);
            d.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.sold);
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

        // === 5. RESPONSE ===
        OnlineOrderResponse res = new OnlineOrderResponse();
        res.setOrderId(savedOrder.getOrderId());
        res.setPaymentId(pay.getPaymentId());
        res.setVnpTxnRef(pay.getVnpTxnRef());
        res.setPaymentUrl(pay.getPaymentUrl());
        res.setPaymentExpiredAt(pay.getExpiredAt());
        res.setMessage("Tạo đơn mua thành công (VNPay)");

        return res;
    }


    // ============================================================
    // 3. APPROVE ĐƠN MUA – GỌI GHN
    // ============================================================
    @Override
    @Transactional
    public BorrowOrder approveBuyOrder(Integer orderId) {

        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        if (!order.getOrderStatus().equals(BorrowOrderStatus.pending)) {
            throw new RuntimeException("Order not in pending state");
        }

        Payment payment = paymentRepository.findByOrder_OrderId(orderId)
                .orElseThrow(() -> new RuntimeException("Payment not found"));

        int ghnPaymentTypeId = payment.getPaymentMethod() == PaymentMethod.vnpay ? 1 : 2;

        BorrowOrderShipping sh = borrowOrderShippingRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Shipping info not found"));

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

                .content("Sach mua tu ApolloLib")
                .items(List.of(new GhnItem("Sach", 1)))
                .build();

        GhnCreateOrderResponse ghnRes = ghnService.createShippingOrder(ghnReq);

        if (ghnRes == null || ghnRes.getCode() != 200) {
            throw new RuntimeException("GHN tạo đơn thất bại");
        }

        order.setGhnOrderCode(ghnRes.getData().getOrder_code());
        order.setOrderStatus(BorrowOrderStatus.approved);

        return borrowOrderRepository.save(order);
    }

}
