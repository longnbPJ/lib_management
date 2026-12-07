package com.along.library.mapper;

import com.along.library.dto.response.CategoryParentResponse;
import com.along.library.entity.cart.CategoryParent;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CategoryParentMapper {

    CategoryParentResponse toResponse(CategoryParent entity);
}
