package com.along.library.service;

import com.along.library.configuration.GhnProperties;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

import static org.springframework.http.HttpStatus.BAD_GATEWAY;

@Service
@RequiredArgsConstructor
public class GhnQuoteService {
    private final RestTemplate rest;
    private final GhnProperties ghn;

    private JsonNode call(String path, HttpMethod method, Object body, boolean shopHeader) {
        HttpHeaders headers = new HttpHeaders();
        headers.set("Token", ghn.getToken());
        headers.setContentType(MediaType.APPLICATION_JSON);
        if (shopHeader) headers.set("ShopId", ghn.getShopId());
        ResponseEntity<JsonNode> response = rest.exchange(
                ghn.getBaseUrl() + path, method, new HttpEntity<>(body, headers), JsonNode.class);
        JsonNode data = response.getBody() == null ? null : response.getBody().path("data");
        if (data == null || data.isMissingNode() || data.isNull()) {
            throw new ResponseStatusException(BAD_GATEWAY, "GHN did not return data");
        }
        return data;
    }

    public JsonNode provinces() {
        return call("/master-data/province", HttpMethod.GET, null, false);
    }

    public JsonNode districts(int provinceId) {
        return call("/master-data/district?province_id=" + provinceId, HttpMethod.GET, null, false);
    }

    public JsonNode wards(int districtId) {
        return call("/master-data/ward", HttpMethod.POST, Map.of("district_id", districtId), false);
    }

    public Map<String, Object> quote(int districtId, String wardCode) {
        JsonNode services = call("/v2/shipping-order/available-services", HttpMethod.POST,
                Map.of("shop_id", Integer.parseInt(ghn.getShopId()),
                        "from_district", ghn.getFromDistrictId(), "to_district", districtId), true);
        if (!services.isArray() || services.isEmpty()) {
            throw new ResponseStatusException(BAD_GATEWAY, "GHN did not return a shipping service");
        }
        JsonNode service = services.get(0);
        int serviceId = service.path("service_id").asInt();
        int serviceTypeId = service.path("service_type_id").asInt();
        if (serviceId == 0) throw new ResponseStatusException(BAD_GATEWAY, "GHN service ID is missing");

        int total = 0;
        if (districtId != ghn.getFromDistrictId()) {
            JsonNode fee = call("/v2/shipping-order/fee", HttpMethod.POST,
                    Map.of("from_district_id", ghn.getFromDistrictId(),
                            "from_ward_code", ghn.getFromWardCode(),
                            "service_id", serviceId, "service_type_id", serviceTypeId,
                            "to_district_id", districtId, "to_ward_code", wardCode,
                            "height", 10, "length", 20, "width", 10, "weight", 300), true);
            total = fee.path("total").asInt();
        }
        return Map.of("serviceId", serviceId, "serviceTypeId", serviceTypeId, "total", total);
    }
}
