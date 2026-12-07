package com.along.library.service;


import com.along.library.configuration.GhnProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;
import org.json.JSONObject;

@Slf4j
@Service
@RequiredArgsConstructor
public class GhnClient {

    private final RestTemplate restTemplate;
    private final GhnProperties ghnProperties;

    public String getOrderStatus(String orderCode) {
        String url = ghnProperties.getBaseUrl() + "/v2/shipping-order/detail";

        HttpHeaders headers = new HttpHeaders();
        headers.set("Token", ghnProperties.getToken());
        headers.setContentType(MediaType.APPLICATION_JSON);

        JSONObject body = new JSONObject();
        body.put("order_code", orderCode);

        HttpEntity<String> entity = new HttpEntity<>(body.toString(), headers);

        ResponseEntity<JsonNode> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                entity,
                JsonNode.class
        );

        return response.getBody().path("data").path("status").asText();
    }
}