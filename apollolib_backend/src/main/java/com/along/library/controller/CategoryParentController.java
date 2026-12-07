package com.along.library.controller;

import com.along.library.dto.request.CategoryParentRequest;
import com.along.library.dto.response.CategoryParentResponse;
import com.along.library.service.CategoryParentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/category-parent")
@RequiredArgsConstructor
public class CategoryParentController {

    private final CategoryParentService service;

    @GetMapping
    public List<CategoryParentResponse> getAll() {
        return service.getAllParents();
    }

    @PostMapping
    public CategoryParentResponse create(@RequestBody CategoryParentRequest req) {
        return service.createParent(req);
    }

    @PutMapping("/{id}")
    public CategoryParentResponse update(
            @PathVariable Integer id,
            @RequestBody CategoryParentRequest req
    ) {
        return service.updateParent(id, req);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id) {
        service.deleteParent(id);
    }
    @GetMapping("/page")
    public Page<CategoryParentResponse> getParentsPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String keyword
    ) {
        return service.getParents(page, size, keyword);
    }

}
