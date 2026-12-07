package com.along.library.dto.request;

import lombok.Data;

import java.util.List;

@Data
public class OfflineOrderRequest {
    private Integer borrowerId;
    private Integer createdById;
    private List<Integer> copies;
    private String mode;
    private String promotionCode;
}
