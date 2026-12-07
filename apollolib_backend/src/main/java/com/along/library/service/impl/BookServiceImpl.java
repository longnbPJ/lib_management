package com.along.library.service.impl;

import com.along.library.dto.request.BookRequest;
import com.along.library.dto.response.BookResponse;
import com.along.library.entity.book.Book;
import com.along.library.entity.cart.Category;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.BookMapper;
import com.along.library.repository.BookRepository;
import com.along.library.repository.CategoryRepository;
import com.along.library.service.BookService;
import com.along.library.service.UploadImageFile;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BookServiceImpl implements BookService {

    private final BookRepository repo;
    private final BookMapper mapper;
    private final CategoryRepository categoryRepo;
    private final UploadImageFile uploadImageFile;
    @Override
    public BookResponse create(BookRequest req, MultipartFile imageFile) {
        Optional<Book> existingBook = repo.findByBookName(req.getBookName());
        if (existingBook.isPresent()) {
            throw new AppException(ErrorCode.BOOKNAME_EXISTED);
        }

        Book book = mapper.toEntity(req);

        // Set category
        if (req.getCategoryIds() != null && !req.getCategoryIds().isEmpty()) {
            List<Category> categories = categoryRepo.findAllById(req.getCategoryIds());
            book.setCategories(categories);
        }

        // Upload image to Cloudinary
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                String imageUrl = uploadImageFile.upload(imageFile); // <-- dùng service upload của bạn
                book.setImage(imageUrl);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi khi upload ảnh sách: " + e.getMessage(), e);
            }
        }

        Book saved = repo.save(book);
        return mapper.toBookResponse(saved);
    }

    @Override
    public BookResponse update(Integer id, BookRequest req, MultipartFile imageFile) {
        Book book = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));

        Optional<Book> bookWithSameName = repo.findByBookName(req.getBookName());
        if (bookWithSameName.isPresent() && !bookWithSameName.get().getBookId().equals(req.getBookId())) {
            throw new AppException(ErrorCode.BOOKNAME_EXISTED);
        }

        // Cập nhật fields cơ bản
        book.setBookName(req.getBookName());
        book.setAuthor(req.getAuthor());
        book.setPublicYear(req.getPublicYear());
        book.setDescription(req.getDescription());
        book.setImportPrice(req.getImportPrice());
        book.setMarketPrice(req.getMarketPrice());

        // Cập nhật categories
        if (req.getCategoryIds() != null) {
            List<Category> categories = categoryRepo.findAllById(req.getCategoryIds());
            book.setCategories(categories);
        }

        // Có ảnh mới thì upload Cloudinary
        if (imageFile != null && !imageFile.isEmpty()) {
            try {
                String imageUrl = uploadImageFile.upload(imageFile);
                book.setImage(imageUrl);
            } catch (Exception e) {
                throw new RuntimeException("Lỗi khi upload ảnh sách: " + e.getMessage(), e);
            }
        }

        Book saved = repo.save(book);
        return mapper.toBookResponse(saved);
    }

    @Override
    public void delete(Integer id) {
        Book book = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        repo.delete(book);
    }

    @Override
    public BookResponse getById(Integer id) {
        Book book = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        return mapper.toBookResponse(book);
    }

    @Override
    public List<BookResponse> getAll() {
        return repo.findAll().stream()
                .map(BookMapper::toBookResponse)
                .toList();
    }
    @Override
    public List<Category> findCategoriesByBookId(Integer bookId) {
        Book book = repo.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Book not found"));
        return book.getCategories();
    }

    public Page<BookResponse> getBooks(int page, int size, String keyword) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("bookName").ascending());

        Page<Book> books;
        if (keyword == null || keyword.isEmpty()) {
            books = repo.findAll(pageable);
        } else {
            books = repo.findByBookNameContainingIgnoreCase(keyword, pageable);
        }

        return books.map(BookMapper::toBookResponse);
    }
    @Override
    public List<BookResponse> getTopBorrowed(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return repo.findTopBorrowed(pageable).stream()
                .map(BookMapper::toBookResponse)
                .toList();
    }

}
