package com.along.library.service.impl;

import com.along.library.dto.request.BookCopyRequest;
import com.along.library.dto.response.BookCopyResponse;
import com.along.library.entity.book.Book;
import com.along.library.entity.book.BookCopy;
import com.along.library.entity.book.BookCopyStatus;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.BookCopyMapper;
import com.along.library.repository.BookCopyRepository;
import com.along.library.repository.BookRepository;
import com.along.library.service.BookCopyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class BookCopyServiceImpl implements BookCopyService {

    private final BookCopyRepository bookCopyRepository;
    private final BookCopyMapper bookCopyMapper;
    private final BookRepository bookRepository;
    @Override
    public List<BookCopyResponse> getAll() {
        List<BookCopy> list = bookCopyRepository.findAll();
        return bookCopyMapper.toBookCopyResponses(list);
    }

    @Override
    public BookCopyResponse create(BookCopyRequest request) {

        BookCopy entity = bookCopyMapper.toEntity(request);

        Book book = bookRepository.findById(request.getBookId())
                .orElseThrow(() -> new RuntimeException("Book not found"));

        entity.setBook(book);

        BookCopy saved = bookCopyRepository.save(entity);
        return bookCopyMapper.toResponse(saved);
    }

        @Override public BookCopyResponse update(Integer id, BookCopyRequest request) {
            BookCopy existing = bookCopyRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("BookCopy not found"));
            Book book = bookRepository.findById(request.getBookId())
                    .orElseThrow(() -> new RuntimeException("Book not found"));
            if (existing.getStatus() == BookCopyStatus.lost
                    && request.getStatus() == BookCopyStatus.available) {
                throw new AppException(ErrorCode.CANNOT_CHANGE);
            }
            existing.setIsbn(request.getIsbn());
            existing.setBook(book);
            existing.setCopyCode(request.getCopyCode());
            existing.setStatus(request.getStatus());
            existing.setBookCopyCondition(request.getBookCopyCondition());
            BookCopy updated = bookCopyRepository.save(existing);
            return bookCopyMapper.toResponse(updated);
        }

    @Override
    public void delete(Integer id) {
        BookCopy copy = bookCopyRepository.findById(id)
                .orElseThrow(() -> new AppException(ErrorCode.BOOK_COPY_NOT_FOUND));

        if (copy.getStatus() == BookCopyStatus.borrowed) {
            throw new AppException(ErrorCode.CANNOT_DELETE_BORROWED);
        }

        bookCopyRepository.delete(copy);
    }


    @Override
    public List<BookCopyResponse> getBookCopyByBookId(Integer bookId) {
        List<BookCopy> copies = bookCopyRepository.findByBook_BookId(bookId);
        return bookCopyMapper.toBookCopyResponses(copies);
    }

    @Override
    public Page<BookCopyResponse> getCopiesByBookId(Integer bookId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return bookCopyRepository.findByBook_BookId(bookId, pageable)
                .map(bookCopyMapper::toResponse);
    }

    @Override
    public List<Map<String, Object>> getConditionStats(Integer bookId) {
        List<Object[]> data = bookCopyRepository.countCopiesByCondition(bookId);
        return data.stream().map(row -> Map.of(
                "condition", row[0] + "%",
                "quantity", row[1]
        )).toList();
    }
    @Override
    public List<BookCopyResponse> getAvailableCopies(String isbn) {

        BigDecimal MIN_CONDITION = new BigDecimal("0.5");

        List<BookCopy> list;

        if (isbn != null && !isbn.isBlank()) {
            list = bookCopyRepository
                    .findByIsbnAndStatusAndBookCopyConditionGreaterThanEqual(
                            isbn,
                            BookCopyStatus.available,
                            MIN_CONDITION
                    );
        } else {
            list = bookCopyRepository
                    .findByStatusAndBookCopyConditionGreaterThanEqual(
                            BookCopyStatus.available,
                            MIN_CONDITION
                    );
        }

        return list.stream()
                .map(bookCopyMapper::toResponse)
                .toList();
    }


}
