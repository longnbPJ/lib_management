package com.along.library.controller;

import com.along.library.dto.request.AccountUpdateRequest;
import com.along.library.dto.request.RequestPassword;
import com.along.library.dto.request.UpdateBankInfoRequest;
import com.along.library.dto.response.AccountResponse;
import com.along.library.dto.response.ApiResponse;
import com.along.library.service.AccountService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/my-info")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class UserAccountController {

    AccountService accountService;

    // Lấy thông tin tài khoản hiện tại
    @GetMapping
    public ApiResponse<AccountResponse> getMyInfo() {
        return ApiResponse.<AccountResponse>builder()
                .result(accountService.getMyInfo())
                .build();
    }

    // Cập nhật thông tin cá nhân
    @PutMapping
    public ApiResponse<AccountResponse> updateMyInfo(@RequestBody @Valid AccountUpdateRequest request) {
        return ApiResponse.<AccountResponse>builder()
                .result(accountService.updateMyInfo(request))
                .message("Cập nhật thông tin thành công")
                .build();
    }

    // Cập nhật avatar
    @PutMapping(value = "/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<AccountResponse> updateAvatarOnly(
            @RequestPart("avatar") MultipartFile avatarFile,
            Authentication authentication
    ) {
        return ApiResponse.<AccountResponse>builder()
                .result(accountService.updateAvatar(avatarFile, authentication))
                .message("Cập nhật avatar thành công")
                .build();
    }

    // Đổi mật khẩu của chính mình
    @PutMapping("/changePassword")
    public ApiResponse<Void> changeMyPassword(@RequestBody @Valid RequestPassword request) {
        accountService.changeMyPassword(request);
        return ApiResponse.<Void>builder()
                .message("Đổi mật khẩu thành công")
                .build();
    }
    @PutMapping("/bank")
    public ApiResponse<AccountResponse> updateBankInfo(
            @RequestBody @Valid UpdateBankInfoRequest request
    ) {
        return ApiResponse.<AccountResponse>builder()
                .result(accountService.updateMyBankInfo(request))
                .message("Cập nhật thông tin ngân hàng thành công")
                .build();
    }
}