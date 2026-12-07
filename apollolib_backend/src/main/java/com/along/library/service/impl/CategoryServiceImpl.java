package com.along.library.service.impl;

import com.along.library.dto.request.CategoryRequest;
import com.along.library.dto.response.CategoryResponse;
import com.along.library.entity.cart.Category;
import com.along.library.entity.cart.CategoryParent;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.CategoryMapper;
import com.along.library.repository.CategoryParentRepository;
import com.along.library.repository.CategoryRepository;
import com.along.library.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryRepository cRepo;
    private final CategoryParentRepository parentRepo;

    @Override
    public List<CategoryResponse> getAllCategories() {
        return cRepo.findAll()
                .stream()
                .map(CategoryMapper::toResponse)
                .toList();
    }

    @Override
    public Page<CategoryResponse> getCategories(int page, int size, String keyword) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("categoryName").ascending());

        Page<Category> categoryPage =
                (keyword == null || keyword.isBlank())
                        ? cRepo.findAll(pageable)
                        : cRepo.findByCategoryNameContainingIgnoreCase(keyword, pageable);

        return categoryPage.map(CategoryMapper::toResponse);
    }

    @Override
    public CategoryResponse createCategory(CategoryRequest req) {

        // 1. Kiểm tra trùng tên
        if (cRepo.findCategoryByCategoryName(req.getCategoryName()).isPresent()) {
            throw new AppException(ErrorCode.CATEGORY_EXISTED);
        }

        // 2. Tạo mới entity
        Category category = new Category();
        category.setCategoryName(req.getCategoryName());

        // 3. Gán parent nếu có
        if (req.getParentId() != null) {
            CategoryParent parent = parentRepo.findById(req.getParentId())
                    // parent không tồn tại
                    .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_PARENT_NOT_FOUND));
            category.setParent(parent);
        }

        Category saved = cRepo.save(category);
        return CategoryMapper.toResponse(saved);
    }

    @Override
    public CategoryResponse updateCategory(Integer id, CategoryRequest req) {

        Category category = cRepo.findById(id)
                // category không tồn tại
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        // Kiểm tra trùng tên
        Optional<Category> dup = cRepo.findCategoryByCategoryName(req.getCategoryName());
        if (dup.isPresent() && !dup.get().getId().equals(id)) {
            throw new AppException(ErrorCode.CATEGORY_EXISTED);
        }

        category.setCategoryName(req.getCategoryName());

        // Set parent
        if (req.getParentId() != null) {
            CategoryParent parent = parentRepo.findById(req.getParentId())
                    .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_PARENT_NOT_FOUND));
            category.setParent(parent);
        } else {
            category.setParent(null); // nếu không gửi parentId thì remove
        }

        Category updated = cRepo.save(category);
        return CategoryMapper.toResponse(updated);
    }

    @Override
    public CategoryResponse deleteCategory(Integer id) {
        Category category = cRepo.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_NOT_FOUND));

        cRepo.delete(category);
        return CategoryMapper.toResponse(category);
    }

    @Override
    public List<CategoryResponse> getCategoriesByParent(Integer parentId) {
        // optional: nếu muốn check parent tồn tại trước khi query
        parentRepo.findById(parentId)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_PARENT_NOT_FOUND));

        return cRepo.findByParent_ParentId(parentId)
                .stream()
                .map(CategoryMapper::toResponse)
                .toList();
    }

    @Override
    public Page<CategoryResponse> getCategoriesByParent(Integer parentId, int page, int size) {

        // optional: nếu muốn check parent tồn tại trước khi query
        parentRepo.findById(parentId)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_PARENT_NOT_FOUND));

        Pageable pageable = PageRequest.of(page, size);
        Page<Category> categories = cRepo.findByParent_ParentId(parentId, pageable);

        return categories.map(CategoryMapper::toResponse);
    }
}
