package com.along.library.service;

import com.along.library.dto.request.BookCopyRequest;
import com.along.library.dto.response.BookCopyResponse;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Map;

public interface BookCopyService {
    List<BookCopyResponse> getAll();
    BookCopyResponse create(BookCopyRequest request);
    BookCopyResponse update(Integer id, BookCopyRequest request);
    void delete(Integer id);
    List<BookCopyResponse> getBookCopyByBookId(Integer bookId);
    Page<BookCopyResponse> getCopiesByBookId(Integer bookId, int page, int size);
    List<Map<String, Object>> getConditionStats(Integer bookId);
    List<BookCopyResponse> getAvailableCopies(String isbn);
}
