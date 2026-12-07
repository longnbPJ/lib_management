package com.along.library.controller;

import com.nimbusds.jose.JOSEException;
import com.along.library.dto.request.AccountCreateRequest;
import com.along.library.dto.request.LoginRequest;
import com.along.library.dto.request.SetPasswordRequest;
import com.along.library.dto.request.SetUsernameRequest;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.AuthResponse;
import com.along.library.entity.account.Account;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.AccountRepository;
import com.along.library.service.AccountService;
import com.along.library.service.Auth.AuthService;
import com.along.library.service.email.EmailVService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import java.text.ParseException;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Tag(name = "Authentication", description = "API xác thực người dùng")
@Slf4j
public class AuthController {

    AuthService authService;
    AccountRepository  accountRepository;
    EmailVService emailVService;
    AccountService accountService;

    @PostMapping("/register")
    @Operation(summary = "Đăng ký tài khoản mới")
    public ApiResponse<Void> register(@Valid @RequestBody AccountCreateRequest request) {
        authService.register(request);
        return ApiResponse.<Void>builder()
                .message("Đăng ký thành công! Vui lòng kiểm tra email để xác thực.")
                .build();
    }

    @PostMapping("/login")
    @Operation(summary = "Đăng nhập")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        var result = authService.login(request);
        return ApiResponse.<AuthResponse>builder()
                .result(result)
                .build();
    }

    @PostMapping("/forgot-password")
    public ApiResponse<Void> forgotPassword(@RequestParam String email) {
        Account account = accountRepository.findAccountByEmail(email)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
        emailVService.sendResetPassword(account);
        return ApiResponse.<Void>builder()
                .message("Đã gửi email đặt lại mật khẩu nếu email tồn tại")
                .build();
    }

    @PostMapping("/set-password")
    public ApiResponse<Void> setPassword(
            @RequestParam String token,
            @Valid @RequestBody SetPasswordRequest request) {

        accountService.setPasswordByToken(token, request);

        return ApiResponse.<Void>builder()
                .message("Đặt mật khẩu thành công!")
                .build();
    }

    @PostMapping("/set-username")
    @Operation(summary = "Đặt username lần đầu (sau khi admin tạo tài khoản)")
    public ApiResponse<Void> setUsername(
            @RequestParam String token,
            @Valid @RequestBody SetUsernameRequest request) {

        accountService.setUsernameByToken(token, request);

        return ApiResponse.<Void>builder()
                .message("Đặt username thành công! Vui lòng tiếp tục đặt mật khẩu.")
                .build();
    }

    @PostMapping("/introspect")
    @Operation(summary = "Kiểm tra token có hợp lệ không")
    public ApiResponse<Void> introspect(@RequestHeader("Authorization") String token)
            throws ParseException, JOSEException {
        String actualToken = token.replace("Bearer ", "");
        authService.introspect(actualToken);
        return ApiResponse.<Void>builder()
                .message("Token hợp lệ")
                .build();
    }

    @PostMapping("/logout")
    @Operation(summary = "Đăng xuất")
    public ApiResponse<Void> logout(@RequestHeader("Authorization") String token)
            throws ParseException, JOSEException {
        String actualToken = token.replace("Bearer ", "");
        authService.logout(actualToken);
        return ApiResponse.<Void>builder()
                .message("Đăng xuất thành công")
                .build();
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refreshToken(@RequestHeader("Authorization") String authorizationHeader) {
        try {
            String refreshToken = authorizationHeader.replace("Bearer ", "");
            AuthResponse result = authService.refreshToken(refreshToken);
            return ApiResponse.<AuthResponse>builder().result(result).build();
        } catch (AppException e) {
            return ApiResponse.<AuthResponse>builder()
                    .code(e.getErrorCode().getCode())
                    .message(e.getMessage())
                    .build();
        } catch (Exception e) {
            return ApiResponse.<AuthResponse>builder()
                    .code(9999)
                    .message(e.getMessage())
                    .build();
        }
    }
}