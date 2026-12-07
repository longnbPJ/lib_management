package com.along.library.service;

import com.along.library.dto.request.BookRequest;
import com.along.library.dto.response.BookResponse;
import com.along.library.entity.cart.Category;
import org.springframework.data.domain.Page;
import org.springframework.data.repository.query.Param;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface BookService {
    BookResponse create(BookRequest req, MultipartFile imageFile);
    BookResponse update(Integer id, BookRequest req, MultipartFile imageFile);
    void delete(Integer id);
    BookResponse getById(Integer id);
    List<BookResponse> getAll();
    List<Category> findCategoriesByBookId(@Param("bookId") Integer bookId);
    Page<BookResponse> getBooks(int page, int size, String keyword);
    List<BookResponse> getTopBorrowed(int limit);

}
