package com.along.library.dto.request;

import lombok.Data;

@Data
public class CategoryRequest {
    private String categoryName;
    private Integer parentId;
}
