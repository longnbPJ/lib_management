package com.along.library.dto.response;

import lombok.Data;

@Data
public class CategoryResponse {
    private Integer categoryId;
    private String categoryName;
    private Integer categoryParentId;
    private String categoryParentName;
}
