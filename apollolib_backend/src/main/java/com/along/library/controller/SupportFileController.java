package com.along.library.controller;

import com.along.library.dto.response.ApiResponse;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/supports")
@RequiredArgsConstructor
public class SupportFileController {

    private final FileStorageService fileStorageService;

    @PostMapping("/{ticketCode}/upload-image")
    public ApiResponse<Map<String, String>> uploadImage(
            @PathVariable String ticketCode,
            @RequestParam("file") MultipartFile file) {

        // Validate image
        if (file.isEmpty()) {
            throw new AppException(ErrorCode.FILE_EMPTY);
        }

        if (file.getContentType() == null || !file.getContentType().startsWith("image/")) {
            throw new AppException(ErrorCode.INVALID_FILE_TYPE);
        }

        // Validate size (max 5MB)
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new AppException(ErrorCode.FILE_TOO_LARGE);
        }

        // Save file
        String imageUrl = fileStorageService.saveImage(file, "support/" + ticketCode);

        return ApiResponse.<Map<String, String>>builder()
                .code(1000)
                .result(Map.of("imageUrl", imageUrl))
                .message("Upload ảnh thành công")
                .build();
    }

    @PostMapping("/{ticketCode}/paste-image")
    public ApiResponse<Map<String, String>> pasteImage(
            @PathVariable String ticketCode,
            @RequestBody Map<String, String> request) {

        String base64Data = request.get("base64Data");
        if (base64Data == null || base64Data.isEmpty()) {
            throw new AppException(ErrorCode.INVALID_REQUEST);
        }

        // Convert base64 to file and save
        String imageUrl = fileStorageService.saveBase64Image(
                base64Data,
                "support/" + ticketCode
        );

        return ApiResponse.<Map<String, String>>builder()
                .code(1000)
                .result(Map.of("imageUrl", imageUrl))
                .message("Paste ảnh thành công")
                .build();
    }
}