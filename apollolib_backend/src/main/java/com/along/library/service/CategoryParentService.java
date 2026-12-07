package com.along.library.service;

import com.along.library.dto.request.CategoryParentRequest;
import com.along.library.dto.response.CategoryParentResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface CategoryParentService {

    List<CategoryParentResponse> getAllParents();

    CategoryParentResponse createParent(CategoryParentRequest req);

    CategoryParentResponse updateParent(Integer id, CategoryParentRequest req);

    void deleteParent(Integer id);
    Page<CategoryParentResponse> getParents(int page, int size, String keyword);

}
