package com.along.library.service;

import com.along.library.dto.request.CategoryRequest;
import com.along.library.dto.response.CategoryResponse;
import org.springframework.data.domain.Page;

import java.util.List;

public interface CategoryService {

    // Lấy toàn bộ (không phân trang)
    List<CategoryResponse> getAllCategories();

    // Lấy phân trang + search
    Page<CategoryResponse> getCategories(int page, int size, String keyword);

    // Tạo category con (có parentId)
    CategoryResponse createCategory(CategoryRequest request);

    // Sửa category
    CategoryResponse updateCategory(Integer id, CategoryRequest request);

    // Xóa category
    CategoryResponse deleteCategory(Integer id);

    // Lấy category con theo parent cha
    List<CategoryResponse> getCategoriesByParent(Integer parentId);
    public Page<CategoryResponse> getCategoriesByParent(Integer parentId, int page, int size);
}
