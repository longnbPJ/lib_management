package com.along.library.controller;

import com.along.library.dto.request.CategoryRequest;
import com.along.library.dto.response.CategoryResponse;
import com.along.library.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    // Lấy toàn bộ
    @GetMapping
    public List<CategoryResponse> getAllCategories() {
        return categoryService.getAllCategories();
    }

    // Tạo category con
    @PostMapping
    public CategoryResponse createCategory(@RequestBody CategoryRequest request) {
        return categoryService.createCategory(request);
    }

    // Cập nhật category
    @PutMapping("/{id}")
    public CategoryResponse updateCategory(
            @PathVariable Integer id,
            @RequestBody CategoryRequest request
    ) {
        return categoryService.updateCategory(id, request);
    }

    // Xóa category
    @DeleteMapping("/{id}")
    public CategoryResponse deleteCategory(@PathVariable Integer id) {
        return categoryService.deleteCategory(id);
    }

    // Lấy danh sách category có phân trang
    @GetMapping("/page")
    public Page<CategoryResponse> getCategoriesPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword
    ) {
        return categoryService.getCategories(page, size, keyword);
    }

    // Lấy category con theo parent ID
    @GetMapping("/by-parent/{parentId}")
    public List<CategoryResponse> getByParent(@PathVariable Integer parentId) {
        return categoryService.getCategoriesByParent(parentId);
    }
    @GetMapping("/by-parent/page/{parentId}")
    public Page<CategoryResponse> getByParent(
            @PathVariable Integer parentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size
    ) {
        return categoryService.getCategoriesByParent(parentId, page, size);
    }

}
