package com.along.library.dto.request;

import lombok.Data;

@Data
public class PromotionValidateRequest {
    private String code;
    private String type;
}
