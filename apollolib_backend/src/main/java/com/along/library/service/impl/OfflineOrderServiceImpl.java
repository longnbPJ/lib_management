package com.along.library.service.impl;

import com.along.library.dto.request.OfflineOrderRequest;
import com.along.library.dto.request.payment.CreatePaymentRequest;
import com.along.library.dto.response.OfflineOrderResponse;
import com.along.library.dto.response.payment.VnpayCreateResponse;
import com.along.library.entity.Setting;
import com.along.library.entity.order.*;
import com.along.library.repository.*;
import com.along.library.entity.*;
import com.along.library.entity.account.Account;
import com.along.library.entity.book.Book;
import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.entity.payment.PaymentLogAction;
import com.along.library.entity.payment.PaymentMethod;
import com.along.library.entity.payment.PaymentStatus;
import com.along.library.entity.payment.PaymentType;
import com.along.library.entity.order.*;
import com.along.library.entity.payment.Payment;
import com.along.library.entity.payment.PaymentLog;
import com.along.library.entity.promotion.Promotion;
import com.along.library.entity.promotion.PromotionStatus;
import com.along.library.entity.promotion.PromotionType;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.OrderMapper;
import com.along.library.repository.*;
import com.along.library.service.OfflineBorrowService;
import com.along.library.service.VnpayService;
import com.along.library.util.NtpTimeService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OfflineOrderServiceImpl implements OfflineBorrowService {

    private final Object lock = new Object();

    private final BorrowOrderRepository borrowOrderRepository;
    private final AccountRepository accountRepository;
    private final BookCopyRepository bookCopyRepository;
    private final SettingRepository settingRepository;
    private final PromotionRepository promotionRepository;
    private final OrderMapper orderMapper;
    private final VnpayService vnpayService;
    private final PaymentRepository paymentRepository;
    private final PaymentLogRepository paymentLogRepository;
    private final NtpTimeService ntpTimeService;

    @Override
    @Transactional
    public OfflineOrderResponse createOfflineBorrowOrder(OfflineOrderRequest req) {
        synchronized (lock) {
            BorrowOrder order = buildOrder(req);

            // mark order paid
            order.setBorrowOrderPaymentStatus(BorrowOrderPaymentStatus.paid);
            borrowOrderRepository.save(order);
            LocalDateTime realNow = ntpTimeService.now();

            // tạo payment offline
            Payment payment = Payment.builder()
                    .order(order)
                    .amount(order.getTotalAmount())
                    .type(req.getMode().equals("borrow") ? PaymentType.deposit : PaymentType.fee)
                    .status(PaymentStatus.success)
                    .paymentMethod(PaymentMethod.cash) // đổi theo enum thật
                    .transactionCode("OFF-" + order.getOrderId() + "-" + System.currentTimeMillis())
                    .description("Thanh toán offline tại quầy cho đơn #" + order.getOrderId())
                    .updatedAt(realNow)
                    .paidAt(realNow)
                    .build();

            payment = paymentRepository.save(payment);

            savePaymentLog(
                    payment,
                    null,
                    PaymentStatus.success.name(),
                    PaymentLogAction.offline, // hoặc create/manual nếu enum chưa có
                    "Thanh toán offline tại quầy",
                    null,
                    order.getCreatedBy()
            );

            // map response
            OfflineOrderResponse response = orderMapper.toResponse(order);
            enrichResponse(response, order);

            response.setPaymentId(payment.getPaymentId());
            response.setVnpTxnRef(null);
            response.setPaymentUrl(null);
            response.setPaymentExpiredAt(null);

            return response;
        }
    }

    @Override
    @Transactional
    public OfflineOrderResponse createOfflineOrderWithPayment(
            OfflineOrderRequest req,
            HttpServletRequest httpRequest) {

        synchronized (lock) {
            // 1. Tạo đơn hàng như bình thường
            BorrowOrder order = buildOrder(req);

            // 2. Tạo payment VNPay
            CreatePaymentRequest paymentRequest = CreatePaymentRequest.builder()
                    .orderId(order.getOrderId())
                    .amount(order.getTotalAmount())
                    .type(req.getMode().equals("borrow") ? PaymentType.deposit : PaymentType.fee)
                    .description("Thanh toan don hang #" + order.getOrderId() +
                            " - " + (req.getMode().equals("borrow") ? "Muon sach" : "Mua sach"))
                    .language("vn")
                    .build();

            VnpayCreateResponse vnpayResponse = vnpayService.createPayment(paymentRequest, httpRequest);

            // 3. Build response với thông tin VNPay
            OfflineOrderResponse response = orderMapper.toResponse(order);
            enrichResponse(response, order);

            // Thêm thông tin VNPay
            response.setPaymentId(vnpayResponse.getPaymentId());
            response.setVnpTxnRef(vnpayResponse.getVnpTxnRef());
            response.setPaymentUrl(vnpayResponse.getPaymentUrl());
            response.setPaymentExpiredAt(vnpayResponse.getExpiredAt());

            return response;
        }
    }

    @Override
    public OfflineOrderResponse getOfflineOrderDetail(Integer orderId) {
        BorrowOrder order = borrowOrderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        OfflineOrderResponse response = orderMapper.toResponse(order);
        enrichResponse(response, order);
        return response;
    }

    private BorrowOrder buildOrder(OfflineOrderRequest req) {
        Account borrower = null;
        if (req.getBorrowerId() != null) {
            borrower = accountRepository.findById(req.getBorrowerId())
                    .orElseThrow(() -> new RuntimeException("Borrower not found"));
        }

        Account creator = accountRepository.findById(req.getCreatedById())
                .orElseThrow(() -> new RuntimeException("Librarian not found"));

        Setting setting = settingRepository.findTopByOrderByEffectiveDateDesc()
                .orElseThrow(() -> new RuntimeException("Setting not found"));

        // CHECK PROMOTION
        Promotion promotion = null;
        if (req.getPromotionCode() != null) {
            promotion = promotionRepository.findByCode(req.getPromotionCode())
                    .orElseThrow(() -> new RuntimeException("Promotion not found"));
        }

        if (promotion != null) {
            validatePromotion(promotion, req.getMode());
        }

        // CREATE ORDER
        BorrowOrder order = new BorrowOrder();
        order.setBorrower(borrower);
        order.setCreatedBy(creator);
        LocalDateTime realNow = ntpTimeService.now();

        order.setBorrowDate(realNow);
        order.setPromotion(promotion);

        // CALC AMOUNTS
        BigDecimal deposit = BigDecimal.ZERO;
        BigDecimal feePerBook = setting.getBaseFee();
        BigDecimal totalFee = BigDecimal.ZERO;

        // CALC DEPOSIT
        for (Integer copyId : req.getCopies()) {
            BookCopy copy = bookCopyRepository.findById(copyId)
                    .orElseThrow(() -> new RuntimeException("Copy not found"));

            if (copy.getStatus() != BookCopyStatus.available) {
                throw new AppException(ErrorCode.COPY_NOT_AVAILABLE);
            }

            Book book = copy.getBook();
            BigDecimal copyPrice = book.getMarketPrice()
                    .multiply(copy.getBookCopyCondition());
            deposit = deposit.add(copyPrice);
        }

        // CALC BASE FEE
        totalFee = feePerBook.multiply(BigDecimal.valueOf(req.getCopies().size()));
        BigDecimal totalAmount = deposit;

        if ("borrow".equals(req.getMode())) {
            totalFee = feePerBook.multiply(BigDecimal.valueOf(req.getCopies().size()));
            totalAmount = deposit.add(totalFee);
        }


        // APPLY PROMOTION
        if (promotion != null) {
            BigDecimal discount = promotion.getDiscountPercent()
                    .divide(BigDecimal.valueOf(100));

            if ("borrow".equals(req.getMode())) {
                totalFee = totalFee.subtract(totalFee.multiply(discount));
                totalAmount = deposit.add(totalFee);
            } else if ("sale".equals(req.getMode())) {
                totalAmount = deposit.subtract(deposit.multiply(discount));
            }
        }

        // MODE: BORROW
        if ("borrow".equals(req.getMode())) {
            order.setOrderStatus(BorrowOrderStatus.approved);
            order.setDepositAmount(deposit);
            order.setBaseFee(feePerBook);
            order.setBorrowOrderDeliveryMethod(BorrowOrderDeliveryMethod.pickup);
            order.setFeeStartDate(realNow.plusDays(setting.getBasePeriodDays()));
            order.setReturnDeadline(order.getFeeStartDate().plusDays(setting.getReturnDeadline()));
            order.setTotalAmount(totalAmount);
            order.setExtraFeePerDay(setting.getExtraFeePerDay());
            order.setExtraFeeTotal(BigDecimal.ZERO);
            order.setBorrowOrderType(BorrowOrderType.borrow);
        } else {
            // MODE: SALE
            order.setOrderStatus(BorrowOrderStatus.bought);
            order.setDepositAmount(deposit);
            order.setBaseFee(BigDecimal.ZERO);
            order.setBorrowOrderDeliveryMethod(BorrowOrderDeliveryMethod.pickup);
            order.setTotalAmount(totalAmount);
            order.setBorrowOrderType(BorrowOrderType.buy);
        }

        // Update promotion usage
        if (promotion != null) {
            promotion.setUsedQuantity(promotion.getUsedQuantity() + 1);
            promotionRepository.save(promotion);
        }

        order = borrowOrderRepository.save(order);

        // SAVE ORDER DETAILS
        for (Integer copyId : req.getCopies()) {
            BookCopy copy = bookCopyRepository.findById(copyId)
                    .orElseThrow(() -> new RuntimeException("Copy not found"));

            BorrowOrderDetailId id = new BorrowOrderDetailId(
                    order.getOrderId(),
                    copy.getBookCopyId()
            );

            BorrowOrderDetail detail = new BorrowOrderDetail();
            detail.setId(id);
            detail.setOrder(order);
            detail.setCopy(copy);
            detail.setBorrowedDate(realNow);
            BigDecimal copyPrice = copy.getBook().getMarketPrice()
                    .multiply(copy.getBookCopyCondition());
            detail.setPriceAtTime(copyPrice);
            if ("borrow".equals(req.getMode())) {
                detail.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.borrowed);
                copy.setStatus(BookCopyStatus.borrowed);
                detail.setBorrowBookCopyCondition(copy.getBookCopyCondition());
            } else {
                detail.setBorrowOrderDetailStatus(BorrowOrderDetailStatus.sold);
                detail.setReturnedDate(null);
                copy.setStatus(BookCopyStatus.sold);
                detail.setBorrowBookCopyCondition(copy.getBookCopyCondition());
            }

            order.getDetails().add(detail);
            bookCopyRepository.save(copy);
        }

        return order;
    }

    /**
     * Validate promotion
     */
    private void validatePromotion(Promotion promotion, String mode) {
        if ("borrow".equals(mode) && promotion.getType() != PromotionType.borrow) {
            throw new AppException(ErrorCode.INVALID_PROMOTION_TYPE);
        }
        if ("sale".equals(mode) && promotion.getType() != PromotionType.sale) {
            throw new AppException(ErrorCode.INVALID_PROMOTION_TYPE);
        }

        LocalDateTime now = ntpTimeService.now();
        if (promotion.getStartDate().isAfter(now) || promotion.getEndDate().isBefore(now)) {
            throw new AppException(ErrorCode.PROMOTION_EXPIRED);
        }

        if (!promotion.getStatus().equals(PromotionStatus.active)) {
            throw new AppException(ErrorCode.PROMOTION_INACTIVE);
        }

        if (promotion.getUsedQuantity() >= promotion.getQuantity()) {
            throw new AppException(ErrorCode.PROMOTION_OUT_OF_STOCK);
        }
    }

    /**
     * Enrich response với các thông tin chi tiết
     */
    private void enrichResponse(OfflineOrderResponse response, BorrowOrder order) {
        response.setBorrowDate(order.getBorrowDate());
        response.setFeeStartDate(order.getFeeStartDate());
        response.setReturnDeadline(order.getReturnDeadline());
        response.setBaseFee(order.getBaseFee());
        response.setExtraFeePerDay(order.getExtraFeePerDay());
        response.setDepositAmount(order.getDepositAmount());
        response.setTotalAmount(order.getTotalAmount());
        response.setOrderStatus(order.getOrderStatus());

        Promotion promo = order.getPromotion();
        if (promo != null) {
            response.setDiscountPercent(
                    promo.getDiscountPercent() != null ? promo.getDiscountPercent() : BigDecimal.ZERO
            );
            response.setPromotionCode(promo.getCode());
        } else {
            response.setDiscountPercent(BigDecimal.ZERO);
            response.setPromotionCode(null);
        }

        List<OfflineOrderResponse.BookCopyItem> items = order.getDetails().stream().map(detail -> {
            BookCopy copy = detail.getCopy();
            Book book = copy.getBook();
            BigDecimal finalPrice = book.getMarketPrice().multiply(copy.getBookCopyCondition());

            return OfflineOrderResponse.BookCopyItem.builder()
                    .isbn(copy.getIsbn())
                    .bookName(book.getBookName())
                    .copyCode(copy.getCopyCode())
                    .finalPrice(finalPrice)
                    .bookCopyCondition(copy.getBookCopyCondition())
                    .build();
        }).toList();

        response.setCopies(items);
    }

    private void savePaymentLog(Payment payment, String oldStatus, String newStatus,
                                PaymentLogAction paymentLogAction, String message, String rawData, Account createBy) {
        PaymentLog logEntry = PaymentLog.builder()
                .payment(payment)
                .oldStatus(oldStatus)
                .newStatus(newStatus)
                .paymentLogAction(paymentLogAction)
                .message(message)
                .rawData(rawData)
                .createdBy(createBy)
                .build();
        paymentLogRepository.save(logEntry);
    }
}