package com.along.library.dto.request;

import lombok.Data;

@Data
public class CartDeleteRequest {
    private Integer accountId;
    private Integer copyId; // bản sao cần xóa
}
