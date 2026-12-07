package com.along.library.service.impl;

import com.along.library.dto.request.CategoryParentRequest;
import com.along.library.dto.response.CategoryParentResponse;
import com.along.library.entity.cart.CategoryParent;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.CategoryParentMapper;
import com.along.library.repository.CategoryParentRepository;
import com.along.library.service.CategoryParentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryParentServiceImpl implements CategoryParentService {

    private final CategoryParentRepository repo;
    private final CategoryParentMapper mapper; // Inject MapStruct mapper

    @Override
    public List<CategoryParentResponse> getAllParents() {
        return repo.findAll()
                .stream()
                .map(mapper::toResponse)
                .toList();
    }

    @Override
    public CategoryParentResponse createParent(CategoryParentRequest req) {

        if (repo.existsByParentName(req.getParentName()))
            throw new AppException(ErrorCode.DUPLICATED);

        CategoryParent parent = new CategoryParent();
        parent.setParentName(req.getParentName());

        repo.save(parent);
        return mapper.toResponse(parent);
    }

    @Override
    public CategoryParentResponse updateParent(Integer id, CategoryParentRequest req) {
        CategoryParent parent = repo.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.CATEGORY_PARENT_NOT_FOUND));

        parent.setParentName(req.getParentName());
        repo.save(parent);

        return mapper.toResponse(parent);
    }

    @Override
    public void deleteParent(Integer id) {
        if (!repo.existsById(id))
            throw new AppException(ErrorCode.CATEGORY_PARENT_NOT_FOUND);

        repo.deleteById(id);
    }
    @Override
    public Page<CategoryParentResponse> getParents(int page, int size, String keyword) {

        Pageable pageable = PageRequest.of(page, size);

        Page<CategoryParent> result;

        if (keyword == null || keyword.isEmpty()) {
            result = repo.findAll(pageable);
        } else {
            result = repo.findByParentNameContainingIgnoreCase(keyword, pageable);
        }

        return result.map(mapper::toResponse);
    }

}
