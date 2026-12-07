package com.along.library.mapper;

import com.along.library.dto.response.CategoryResponse;
import com.along.library.entity.cart.Category;
import org.springframework.stereotype.Component;

@Component

public class CategoryMapper {
    public static CategoryResponse toResponse(Category category) {
        CategoryResponse response = new CategoryResponse();
        response.setCategoryId(category.getId());
        response.setCategoryName(category.getCategoryName());
        response.setCategoryParentId(category.getParent().getParentId());
        response.setCategoryParentName(category.getParent().getParentName());
        return response;
    }
}
