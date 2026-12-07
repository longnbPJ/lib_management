package com.along.library.controller;

import com.along.library.util.NtpTimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/time")
@RequiredArgsConstructor
public class TimeController {

    private final NtpTimeService nptTimeService;

    // Lấy thời gian thực theo giờ Việt Nam
    @GetMapping("/now")
    public ResponseEntity<?> getServerTimeNow() {
        return ResponseEntity.ok(nptTimeService.now());
    }

    // Lấy thời gian thực UTC
    @GetMapping("/utc")
    public ResponseEntity<?> getServerTimeUtc() {
        return ResponseEntity.ok(nptTimeService.nowUtc());
    }

    // Lấy ngày (LocalDate) thực tế theo giờ VN
    @GetMapping("/today")
    public ResponseEntity<?> getTodayDate() {
        return ResponseEntity.ok(nptTimeService.now().toLocalDate());
    }
}
