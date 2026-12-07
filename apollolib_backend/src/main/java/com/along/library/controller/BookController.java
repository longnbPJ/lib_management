package com.along.library.controller;

import com.along.library.dto.request.BookRequest;
import com.along.library.dto.response.BookResponse;
import com.along.library.dto.response.CategoryResponse;
import com.along.library.entity.cart.Category;
import com.along.library.service.BookService;
import com.along.library.service.UploadImageFile;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/books")
public class BookController {

    private final BookService service;
    private final UploadImageFile uploadImageFile;
@PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
public ResponseEntity<BookResponse> create(
        @RequestPart("book") BookRequest req,
        @RequestPart(value = "imageFile", required = false) MultipartFile imageFile
) {
     return ResponseEntity.ok(service.create(req, imageFile));
}

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<BookResponse> update(
            @PathVariable Integer id,
            @RequestPart("book") BookRequest req,
            @RequestPart(value = "imageFile", required = false) MultipartFile imageFile
    ) {
        return ResponseEntity.ok(service.update(id, req, imageFile));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Integer id) {
        service.delete(id);
        return ResponseEntity.ok("Deleted Successfully");
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookResponse> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @GetMapping("/all")
    public ResponseEntity<List<BookResponse>> getAll() {
        return ResponseEntity.ok(service.getAll());
    }


    @GetMapping("/{id}/categories")
    public ResponseEntity<List<CategoryResponse>> getCategoriesByBook(@PathVariable Integer id) {
        List<Category> categories = service.findCategoriesByBookId(id);
        List<CategoryResponse> response = categories.stream().map(c -> {
            CategoryResponse cr = new CategoryResponse();
            cr.setCategoryId(c.getId());
            cr.setCategoryName(c.getCategoryName());
            return cr;
        }).toList();
        return ResponseEntity.ok(response);
    }
    @GetMapping("/page")
    public Map<String, Object> getBooks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String keyword) {

        Page<BookResponse> bookPage = service.getBooks(page, size, keyword);

        Map<String, Object> response = new HashMap<>();
        response.put("books", bookPage.getContent());
        response.put("currentPage", bookPage.getNumber());
        response.put("totalPages", bookPage.getTotalPages());
        response.put("totalItems", bookPage.getTotalElements());

        return response;
    }
    @GetMapping("/top-borrowed")
    public ResponseEntity<List<BookResponse>> getTopBorrowed(
            @RequestParam(defaultValue = "6") int limit) {
        return ResponseEntity.ok(service.getTopBorrowed(limit));
    }

}

//chuyen vao menu trong hồ sơ, danh sách đã mượn và đã trả trong 1 năm