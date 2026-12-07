package com.along.library.controller;

import com.along.library.dto.request.support.SupportCreateRequest;
import com.along.library.dto.request.support.SupportUpdateRequest;
import com.along.library.dto.response.ApiResponse;
import com.along.library.dto.response.support.SupportResponse;
import com.along.library.entity.support.SupportStatus;
import com.along.library.service.SupportService;
import jakarta.validation.Valid;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/supports")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
public class SupportController {

    SupportService supportService;

    @PostMapping("/create")
    public ApiResponse<SupportResponse> createTicket(@Valid @RequestBody SupportCreateRequest request) {
        return ApiResponse.<SupportResponse>builder()
                .code(1000)
                .result(supportService.createSupportTicket(request))
                .message("Tạo ticket hỗ trợ thành công")
                .build();
    }

    @GetMapping("/my")
    public ApiResponse<Page<SupportResponse>> getMyTickets(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort) {

        String[] sortParams = sort.split(",");
        Sort.Direction direction = Sort.Direction.fromString(sortParams.length > 1 ? sortParams[1] : "desc");
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortParams[0]));

        return ApiResponse.<Page<SupportResponse>>builder()
                .code(1000)
                .result(supportService.getMyTickets(pageable))
                .build();
    }

    @GetMapping("/my/{supportId}")
    public ApiResponse<SupportResponse> getMyTicketDetail(@PathVariable Integer supportId) {
        return ApiResponse.<SupportResponse>builder()
                .code(1000)
                .result(supportService.getMyTicketDetail(supportId))
                .build();
    }

    // LIBRARIAN & ADMIN: Quản lý ticket
    @GetMapping
    public ApiResponse<Page<SupportResponse>> searchTickets(
            @RequestParam(required = false) SupportStatus status,
            @RequestParam(required = false) String priority,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Integer assignedToId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "15") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        var result = supportService.searchTickets(status, priority, category, assignedToId, keyword, fromDate, toDate, pageable);

        return ApiResponse.<Page<SupportResponse>>builder()
                .code(1000)
                .result(result)
                .build();
    }

    @GetMapping("/{supportId}")
    public ApiResponse<SupportResponse> getTicketDetail(@PathVariable Integer supportId) {
        return ApiResponse.<SupportResponse>builder()
                .code(1000)
                .result(supportService.getTicketDetail(supportId))
                .build();
    }

    @PatchMapping("/{supportId}")
    public ApiResponse<SupportResponse> updateTicket(
            @PathVariable Integer supportId,
            @Valid @RequestBody SupportUpdateRequest request) {

        return ApiResponse.<SupportResponse>builder()
                .code(1000)
                .result(supportService.updateTicket(supportId, request))
                .message("Cập nhật ticket thành công")
                .build();
    }

    @GetMapping("/stats")
    public ApiResponse<?> getStats() {
        return ApiResponse.builder()
                .code(1000)
                .result(Map.of(
                        "open", supportService.countOpenTickets(),
                        "inprogress", supportService.countInProgressTickets(),
                        "closed", supportService.countClosedTickets()
                ))
                .build();
    }


}