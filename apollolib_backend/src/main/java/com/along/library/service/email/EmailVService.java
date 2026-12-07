package com.along.library.service.email;

import com.along.library.entity.account.Account;
import com.along.library.entity.email.EmailVToken;
import com.along.library.entity.email.EmailVTokenPurpose;
import com.along.library.repository.EmailVTokenRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class EmailVService {

    EmailVTokenRepository tokenRepository;
    EmailService emailService;

    @NonFinal
    @Value("${app.frontend.base-url}")
    private String frontendBaseUrl;

    @NonFinal
    @Value("${app.email-token.expiry-minutes}")
    private long tokenEmailExpiry;

    private String buildExpiryText() {
        long h = tokenEmailExpiry / 60;
        long m = tokenEmailExpiry % 60;
        return h > 0 ? h + " giờ " + (m > 0 ? m + " phút" : "") : m + " phút";
    }

    private EmailVToken createToken(Account acc, EmailVTokenPurpose purpose) {
        tokenRepository.revokeActiveTokens(
                acc.getAccountId(),
                purpose,
                LocalDateTime.now()
        );

        EmailVToken token = EmailVToken.builder()
                .token(UUID.randomUUID().toString())
                .account(acc)
                .purpose(purpose)
                .expiryDate(LocalDateTime.now().plusMinutes(tokenEmailExpiry))
                .verified(false)
                .build();

        return tokenRepository.save(token);
    }

    private void send(String to, String subject, String html) {
        emailService.sendHtmlEmail(to, subject, html);
    }

    private String emailTemplate(String greetingName, String desc, String url) {
        return String.format(
                "<html><body>" +
                        "<h2>Xin chào %s,</h2>" +
                        "<p>%s</p>" +
                        "<p style='text-align:center'>" +
                        "<a href='%s' style='padding:12px 25px; background:#28a745; color:white; text-decoration:none;'>Tiếp tục</a>" +
                        "</p>" +
                        "<p>Link có hiệu lực trong %s.</p>" +
                        "</body></html>",
                greetingName, desc, url, buildExpiryText()
        );
    }

    @Transactional
    public void sendVerifyRegister(Account acc) {
        var token = createToken(acc, EmailVTokenPurpose.VERIFY_REGISTER);
        String link = frontendBaseUrl + "/verify-email?token=" + token.getToken();

        send(acc.getEmail(),
                "Xác thực email",
                emailTemplate(acc.getFullName(), "Vui lòng xác thực email để kích hoạt tài khoản", link)
        );
    }

    @Transactional
    public void sendVerifyAdminCreate(Account acc) {
        var token = createToken(acc, EmailVTokenPurpose.VERIFY_ADMIN_CREATE);
        String link = frontendBaseUrl + "/verify-email?token=" + token.getToken();

        send(acc.getEmail(),
                "Tài khoản đã được tạo",
                emailTemplate(
                        acc.getFullName(),
                        "Tài khoản của bạn đã được admin tạo. Vui lòng xác thực và đặt mật khẩu.",
                        link
                ));
    }

    @Transactional
    public void sendVerifyChangeEmail(Account acc, String newEmail) {
        tokenRepository.revokeActiveTokens(
                acc.getAccountId(),
                EmailVTokenPurpose.VERIFY_CHANGE_EMAIL,
                LocalDateTime.now()
        );

        var token = EmailVToken.builder()
                .token(UUID.randomUUID().toString())
                .account(acc)
                .newEmail(newEmail)
                .purpose(EmailVTokenPurpose.VERIFY_CHANGE_EMAIL)
                .expiryDate(LocalDateTime.now().plusMinutes(tokenEmailExpiry))
                .verified(false)
                .build();

        tokenRepository.save(token);
        String link = frontendBaseUrl + "/verify-email?token=" + token.getToken();

        send(newEmail,
                "Xác thực email mới",
                emailTemplate(
                        acc.getFullName(),
                        "Bạn vừa yêu cầu thay đổi email. Vui lòng xác thực email mới.",
                        link
                ));
    }

    @Transactional
    public void sendResetPassword(Account acc) {
        var token = createToken(acc, EmailVTokenPurpose.RESET_PASSWORD);
        String link = frontendBaseUrl + "/verify-email?token=" + token.getToken();

        send(acc.getEmail(),
                "Yêu cầu đặt lại mật khẩu",
                emailTemplate(
                        acc.getFullName(),
                        "Vui lòng bấm nút bên dưới để đặt lại mật khẩu.",
                        link
                ));
    }
}