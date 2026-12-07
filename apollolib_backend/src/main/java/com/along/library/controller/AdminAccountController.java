package com.along.library.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.along.library.dto.request.AccountAdminRequest;
import com.along.library.dto.request.SortField;
import com.along.library.dto.response.AccountResponse;
import com.along.library.dto.response.ApiResponse;
import com.along.library.entity.account.AccountStatus;
import com.along.library.entity.Role;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.repository.RoleRepository;
import com.along.library.service.AccountService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class AdminAccountController {

    AccountService accountService;
    RoleRepository roleRepository;

    // Lấy tất cả tài khoản
    @GetMapping
    public ApiResponse<Page<AccountResponse>> getAllAccounts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) AccountStatus status,
            @RequestParam(required = false) Integer roleId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate
    ) {
        List<SortField> sortList = List.of();
        if (sort != null && !sort.isBlank()) {
            try {
                // parse JSON string thành List<SortField>
                ObjectMapper mapper = new ObjectMapper();
                sortList = Arrays.asList(mapper.readValue(sort, SortField[].class));
            } catch (Exception e) {
                throw new AppException(ErrorCode.INVALID_REQUEST);
            }
        }

        return ApiResponse.<Page<AccountResponse>>builder()
                .result(accountService.getAllAccounts(
                        page, size, sortList, keyword, status, roleId, startDate, endDate
                ))
                .build();
    }


    // Lấy chi tiết tài khoản
    @GetMapping("/{accountId}")
    public ApiResponse<AccountResponse> getAccountById(@PathVariable Integer accountId) {
        return ApiResponse.<AccountResponse>builder()
                .result(accountService.getAccountById(accountId))
                .build();
    }

    // Tạo mới tài khoản
    @PostMapping
    public ApiResponse<Void> createAccount(@RequestBody @Valid AccountAdminRequest request) {
        accountService.createAccountByAdmin(request);
        return ApiResponse.<Void>builder()
                .message("Tạo tài khoản thành công! Chờ người dùng xác minh email và đặt mật khẩu.")
                .build();
    }

    // Cập nhật tài khoản
    @PutMapping
    public ApiResponse<AccountResponse> updateAccount(@RequestBody @Valid AccountAdminRequest request) {
        return ApiResponse.<AccountResponse>builder()
                .result(accountService.updateAccountByAdmin(request))
                .message("Cập nhật tài khoản thành công")
                .build();
    }

    // Xóa tài khoản
    @DeleteMapping("/{accountId}")
    public ApiResponse<Void> deleteAccount(@PathVariable Integer accountId) {
        accountService.deleteAccountByAdmin(accountId);
        return ApiResponse.<Void>builder()
                .message("Đã xóa tài khoản thành công")
                .build();
    }

    @GetMapping("/roles")
    public ApiResponse<List<Role>> getRoles() {
        return ApiResponse.<List<Role>>builder()
                .result(roleRepository.findAll())
                .build();
    }

    // Lấy ALL user (phục vụ NotificationSend)
    @GetMapping("/all")
    public ApiResponse<List<AccountResponse>> getAllUsersSimple() {
        return ApiResponse.<List<AccountResponse>>builder()
                .result(accountService.getAllAccountsSimple())
                .build();
    }
}
