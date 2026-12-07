package com.along.library.controller;

import com.along.library.dto.request.BookCopyRequest;
import com.along.library.dto.response.BookCopyResponse;
import com.along.library.service.BookCopyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/bookcopys")
public class BookCopyController {
    private final BookCopyService bookCopyService;
    @GetMapping
    public List<BookCopyResponse> getAllBookCopies(){
        return bookCopyService.getAll();
    }
        @PostMapping
        public BookCopyResponse create(@RequestBody BookCopyRequest request){
            return bookCopyService.create(request);
        }

    @PutMapping("/{id}")
    public BookCopyResponse update(@PathVariable Integer id,
                                   @RequestBody BookCopyRequest request){
        return bookCopyService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Integer id){
        bookCopyService.delete(id);
    }
    @GetMapping("/book/{bookId}")
    public List<BookCopyResponse> getBookCopyByBookId(@PathVariable Integer bookId) {
        return bookCopyService.getBookCopyByBookId(bookId);
    }
    @GetMapping("/page")
    public Map<String, Object> getBookCopiesByBookId(
            @RequestParam Integer bookId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        Page<BookCopyResponse> copyPage = bookCopyService.getCopiesByBookId(bookId, page, size);

        Map<String, Object> response = new HashMap<>();
        response.put("copies", copyPage.getContent());
        response.put("currentPage", copyPage.getNumber());
        response.put("totalPages", copyPage.getTotalPages());
        response.put("totalItems", copyPage.getTotalElements());

        return response;
    }
    @GetMapping("/condition-stats/{bookId}")
    public ResponseEntity<?> getConditionStats(@PathVariable Integer bookId) {
        List<Map<String, Object>> stats = bookCopyService.getConditionStats(bookId);

        if (stats.isEmpty()) {
            return ResponseEntity.ok(Map.of(
                    "message", "Không tìm thấy bản sao nào cho sách có ID: " + bookId,
                    "result", List.of()
            ));
        }

        return ResponseEntity.ok(Map.of(
                "message", "Thống kê độ mới bản sao theo phần trăm",
                "result", stats
        ));
    }

    @GetMapping("/available")
    public List<BookCopyResponse> getAvailableCopies(
            @RequestParam(required = false) String isbn
    ) {
        return bookCopyService.getAvailableCopies(isbn);
    }
}
