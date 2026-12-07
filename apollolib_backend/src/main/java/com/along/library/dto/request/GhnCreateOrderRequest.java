package com.along.library.dto.request;

import com.along.library.entity.delivery.GhnItem;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class GhnCreateOrderRequest {
    private int payment_type_id;
    private String required_note;

    private int from_district_id;
    private String from_ward_code;

    private String to_name;
    private String to_phone;
    private String to_address;
    private int to_district_id;
    private String to_ward_code;

    private int service_id;

    private int weight;
    private int length;
    private int width;
    private int height;
    private String content;  // mo ta hang hoa
    private List<GhnItem> items;

}
