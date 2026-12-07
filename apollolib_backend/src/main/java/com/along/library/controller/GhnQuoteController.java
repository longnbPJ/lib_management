package com.along.library.controller;

import com.along.library.service.GhnQuoteService;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ghn")
@RequiredArgsConstructor
public class GhnQuoteController {
    private final GhnQuoteService service;

    @GetMapping("/provinces")
    public JsonNode provinces() {
        return service.provinces();
    }

    @GetMapping("/districts")
    public JsonNode districts(@RequestParam int provinceId) {
        return service.districts(provinceId);
    }

    @GetMapping("/wards")
    public JsonNode wards(@RequestParam int districtId) {
        return service.wards(districtId);
    }

    @PostMapping("/quote")
    public Map<String, Object> quote(@RequestBody QuoteRequest request) {
        return service.quote(request.districtId(), request.wardCode());
    }

    public record QuoteRequest(int districtId, String wardCode) {}
}
