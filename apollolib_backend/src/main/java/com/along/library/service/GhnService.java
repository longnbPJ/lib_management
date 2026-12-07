package com.along.library.service;

import com.along.library.dto.request.GhnCreateOrderRequest;
import com.along.library.dto.response.GhnCreateOrderResponse;
import com.along.library.configuration.GhnProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
@Slf4j
public class GhnService {

    private final RestTemplate rest;

    private final GhnProperties ghnProperties;

    /**
     * Tạo đơn hàng GHN
     */
    public GhnCreateOrderResponse createShippingOrder(GhnCreateOrderRequest req) {

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Token", ghnProperties.getToken());
            headers.set("ShopId", ghnProperties.getShopId());
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<GhnCreateOrderRequest> entity = new HttpEntity<>(req, headers);

            String url = ghnProperties.getBaseUrl() + "/v2/shipping-order/create";

            log.info("[GHN] Creating order...");
            log.info("[GHN] Payload: {}", req);

            ResponseEntity<GhnCreateOrderResponse> response =
                    rest.postForEntity(url, entity, GhnCreateOrderResponse.class);

            if (response.getBody() != null) {
                log.info("[GHN] Order created successfully: {}", response.getBody());
                return response.getBody();
            } else {
                log.error("[GHN] API trả về null!");
                throw new RuntimeException("GHN API trả về null");
            }

        } catch (Exception ex) {
            log.error("[GHN] Error creating order: {}", ex.getMessage());
            throw new RuntimeException("Không gọi được API GHN: " + ex.getMessage());
        }
    }
}
