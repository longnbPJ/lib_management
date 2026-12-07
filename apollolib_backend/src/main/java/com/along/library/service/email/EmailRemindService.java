package com.along.library.service.email;

import com.along.library.entity.order.BorrowOrder;
import com.along.library.entity.email.EmailRemind;
import com.along.library.entity.email.EmailRemindStatus;
import com.along.library.entity.email.EmailRemindType;
import com.along.library.repository.EmailRemindRepository;
import com.along.library.util.NtpTimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class EmailRemindService {

    private final EmailService emailService;
    private final EmailRemindRepository emailRemindRepository;
    private final NtpTimeService ntpTimeService;

    @Transactional
    public void sendFeeStartRemind(BorrowOrder order) {
        Integer orderId = order.getOrderId();
        LocalDate today = ntpTimeService.now().toLocalDate();

        if (emailRemindRepository.existsByOrder_OrderIdAndRemindType(
                orderId, EmailRemindType.fee_start)) {
            return;
        }

        sendAndLog(order, EmailRemindType.fee_start,
                "[Library] Đơn mượn bắt đầu tính phí", today);
    }

    @Transactional
    public void sendPreDeadlineRemind(BorrowOrder order) {
        Integer orderId = order.getOrderId();
        LocalDate today = ntpTimeService.now().toLocalDate();

        if (emailRemindRepository.existsByOrder_OrderIdAndRemindTypeAndSentDate(
                orderId, EmailRemindType.pre_deadline, today)) {
            return;
        }

        sendAndLog(order, EmailRemindType.pre_deadline,
                "[Library] Đơn mượn sắp đến hạn trả", today);
    }

    private void sendAndLog(
            BorrowOrder order,
            EmailRemindType type,
            String subject,
            LocalDate today
    ) {
        LocalDateTime now = ntpTimeService.now();
        String to = order.getBorrower() != null ? order.getBorrower().getEmail() : null;
        String body = buildBody(order);

        EmailRemind remind = EmailRemind.builder()
                .order(order)
                .remindType(type)
                .status(EmailRemindStatus.sent)
                .sentAt(now)
                .sentDate(today)
                .emailTo(to)
                .subject(subject)
                .body(body)
                .build();

        try {
            if (to == null || to.isBlank()) {
                remind.setStatus(EmailRemindStatus.failed);
                remind.setErrorMessage("borrower email is null/blank");
                emailRemindRepository.save(remind);
                return;
            }

            emailService.sendHtmlEmail(to, subject, body);
            emailRemindRepository.save(remind);

        } catch (Exception ex) {
            remind.setStatus(EmailRemindStatus.failed);
            remind.setErrorMessage(ex.getMessage());
            emailRemindRepository.save(remind);
        }
    }

    private String buildBody(BorrowOrder o) {
        LocalDateTime now = ntpTimeService.now();
        BigDecimal deposit = nvl(o.getDepositAmount());
        BigDecimal extra = nvl(o.getExtraFeePerDay());

        long daysLate = 0;
        if (o.getFeeStartDate() != null && now.isAfter(o.getFeeStartDate())) {
            daysLate = Duration.between(o.getFeeStartDate(), now).toDays();
        }

        BigDecimal refundToday = deposit.subtract(extra.multiply(BigDecimal.valueOf(daysLate)));
        if (refundToday.compareTo(BigDecimal.ZERO) < 0) refundToday = BigDecimal.ZERO;

        return """
<html>
<body style="font-family:Arial,sans-serif; background:#f6f8fb; padding:20px;">
  <div style="max-width:650px; margin:auto; background:#ffffff; border-radius:12px; padding:20px; border:1px solid #e9ecef;">
    <h2 style="margin-top:0; color:#0d6efd;">Nhắc nhở đơn mượn sách</h2>
    <p>Đơn mượn của bạn đang cần chú ý. Vui lòng kiểm tra thông tin bên dưới:</p>

    <table style="width:100%%; border-collapse:collapse; margin-top:12px;">
      <tr><td style="padding:8px; border-bottom:1px solid #eee; width:45%%"><b>Mã đơn</b></td>
          <td style="padding:8px; border-bottom:1px solid #eee;">%s</td></tr>
      <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Ngày mượn (borrowDate)</b></td>
          <td style="padding:8px; border-bottom:1px solid #eee;">%s</td></tr>
      <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Ngày bắt đầu tính phí (feeStartDate)</b></td>
          <td style="padding:8px; border-bottom:1px solid #eee;">%s</td></tr>
      <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Tiền cọc (depositAmount)</b></td>
          <td style="padding:8px; border-bottom:1px solid #eee;">%s</td></tr>
      <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Phí trên ngày (extraFeePerDay)</b></td>
          <td style="padding:8px; border-bottom:1px solid #eee;">%s</td></tr>
      <tr><td style="padding:8px; border-bottom:1px solid #eee;"><b>Tiền hoàn lại nếu trả hôm nay</b></td>
          <td style="padding:8px; border-bottom:1px solid #eee; color:#198754;"><b>%s</b></td></tr>
      <tr><td style="padding:8px;"><b>Hạn trả cuối (returnDeadline)</b></td>
          <td style="padding:8px;"><b style="color:#dc3545;">%s</b></td></tr>
    </table>

    <div style="margin-top:18px; padding:12px; background:#fff3cd; border-radius:8px; border:1px solid #ffe69c;">
      <b>Lưu ý:</b> Trả sách đúng hạn để tránh phát sinh phí.
    </div>

    <p style="margin-top:18px; font-size:12px; color:#6c757d;">
      Thư này được gửi tự động từ hệ thống thư viện.
    </p>
  </div>
</body>
</html>
""".formatted(
                o.getOrderId(),
                fmt(o.getBorrowDate()),
                fmt(o.getFeeStartDate()),
                money(deposit),
                money(extra),
                money(refundToday),
                fmt(o.getReturnDeadline())
        );
    }

    private BigDecimal nvl(BigDecimal x) { return x == null ? BigDecimal.ZERO : x; }

    private String fmt(LocalDateTime t) {
        return t == null ? "(chưa có)" : t.toString().replace("T", " ");
    }

    private String money(BigDecimal m) {
        return m.setScale(0, RoundingMode.HALF_UP).toPlainString() + " VND";
    }
}