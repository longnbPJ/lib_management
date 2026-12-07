package com.along.library.controller;

import com.along.library.dto.response.ApiResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.account.AccountStatus;
import com.along.library.entity.email.EmailVToken;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.EmailVTokenRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class EmailVController {

    EmailVTokenRepository tokenRepository;
    AccountRepository accountRepository;

    @Transactional
    @GetMapping("/verify-email")
    public ApiResponse<Map<String, Object>> verifyEmail(@RequestParam String token) {

        EmailVToken vToken = tokenRepository.findByToken(token)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN));

        // Token đã dùng
        if (Boolean.TRUE.equals(vToken.getVerified())) {
            log.warn("Token đã được sử dụng: {}", token);
            return ApiResponse.<Map<String, Object>>builder()
                    .code(4002)
                    .message("Token đã được sử dụng.")
                    .result(Map.of(
                            "success", false,
                            "type", "used"
                    ))
                    .build();
        }

        // Token hết hạn
        if (vToken.isExpired()) {
            log.warn("Token đã hết hạn: {}", token);
            return ApiResponse.<Map<String, Object>>builder()
                    .code(4001)
                    .message("Token đã hết hạn, vui lòng thao tác lại.")
                    .result(Map.of(
                            "success", false,
                            "type", "expired"
                    ))
                    .build();
        }

        Account account = vToken.getAccount();

        switch (vToken.getPurpose()) {

            case VERIFY_REGISTER: {
                account.setStatus(AccountStatus.active);
                accountRepository.save(account);

                vToken.setVerified(true);
                tokenRepository.save(vToken);

                log.info("Xác thực đăng ký thành công cho: {}", account.getEmail());

                return ApiResponse.<Map<String, Object>>builder()
                        .code(1000)
                        .message("Xác thực email thành công!")
                        .result(Map.of(
                                "success", true,
                                "type", "register_success"
                        ))
                        .build();
            }

            case VERIFY_ADMIN_CREATE: {
                log.info("Token admin create hợp lệ cho: {}", account.getEmail());

                return ApiResponse.<Map<String, Object>>builder()
                        .code(1000)
                        .message("Xác thực thành công! Vui lòng đặt username và mật khẩu.")
                        .result(Map.of(
                                "success", true,
                                "type", "admin_create_requires_password",
                                "token", vToken.getToken()
                        ))
                        .build();
            }

            case VERIFY_CHANGE_EMAIL: {
                String newEmail = vToken.getNewEmail();
                if (newEmail == null || newEmail.isBlank()) {
                    throw new AppException(ErrorCode.INVALID_TOKEN);
                }

                accountRepository.findAccountByEmail(newEmail)
                        .ifPresent(a -> {
                            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "email");
                        });

                account.setEmail(newEmail);
                accountRepository.save(account);

                vToken.setVerified(true);
                tokenRepository.save(vToken);

                log.info("Đổi email thành công: {} -> {}", account.getUserName(), newEmail);

                return ApiResponse.<Map<String, Object>>builder()
                        .code(1000)
                        .message("Xác thực email mới thành công!")
                        .result(Map.of(
                                "success", true,
                                "type", "change_email_success"
                        ))
                        .build();
            }

            case RESET_PASSWORD: {
                log.info("Token reset password hợp lệ cho: {}", account.getEmail());

                return ApiResponse.<Map<String, Object>>builder()
                        .code(1000)
                        .message("Token hợp lệ! Vui lòng đặt mật khẩu mới.")
                        .result(Map.of(
                                "success", true,
                                "type", "reset_password",
                                "token", vToken.getToken()
                        ))
                        .build();
            }

            default: {
                log.warn("Purpose không hỗ trợ: {}", vToken.getPurpose());
                throw new AppException(ErrorCode.INVALID_TOKEN);
            }
        }
    }
}