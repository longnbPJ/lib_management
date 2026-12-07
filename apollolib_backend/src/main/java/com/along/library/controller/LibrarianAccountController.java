package com.along.library.controller;

import com.along.library.dto.request.AccountLibrarianRequest;
import com.along.library.dto.request.OfflineOrderRequest;
import com.along.library.dto.response.AccountResponse;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.OfflineOrderResponse;
import com.along.library.service.AccountService;
import com.along.library.service.OfflineBorrowService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/librarian")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class LibrarianAccountController {

    AccountService accountService;
    OfflineBorrowService offlineBorrowService;

    @GetMapping("/accounts")
    public ApiResponse<List<AccountResponse>> getAllAccounts(){
        return ApiResponse.<List<AccountResponse>>builder()
                .message("Lấy danh sách reader thành công")
                .result(accountService.getAllAccountsByLibrarian())
                .build();
    }

    @PostMapping("/accounts")
    public ApiResponse<Void> createAccount(@RequestBody @Valid AccountLibrarianRequest request) {
        accountService.createAccountByLibrarian(request);
        return ApiResponse.<Void>builder()
                .message("Tạo tài khoản thành công! Chờ người dùng xác minh email và đặt mật khẩu.")
                .build();
    }

    @PostMapping("/order")
    public ApiResponse<OfflineOrderResponse> createOfflineOrder(
            @RequestBody OfflineOrderRequest request) {

        OfflineOrderResponse response = offlineBorrowService.createOfflineBorrowOrder(request);
        return ApiResponse.success(response);
    }

    @PostMapping("/order/with-payment")
    public ApiResponse<OfflineOrderResponse> createOfflineOrderWithPayment(
            @RequestBody OfflineOrderRequest request,
            HttpServletRequest httpRequest) {

        OfflineOrderResponse response = offlineBorrowService
                .createOfflineOrderWithPayment(request, httpRequest);

        return ApiResponse.<OfflineOrderResponse>builder()
                .message("Tạo đơn và link thanh toán thành công!")
                .result(response)
                .build();
    }

    @GetMapping("/order/{orderId}")
    public ApiResponse<OfflineOrderResponse> getOfflineOrderDetail(
            @PathVariable Integer orderId) {

        OfflineOrderResponse response = offlineBorrowService.getOfflineOrderDetail(orderId);
        return ApiResponse.success(response);
    }
}