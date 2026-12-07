    package com.along.library.mapper;

    import com.along.library.dto.request.BookRequest;
    import com.along.library.dto.response.BookResponse;
    import com.along.library.dto.response.CategoryResponse;
    import com.along.library.entity.book.Book;
    import org.springframework.stereotype.Component;

    import java.util.List;
    import java.util.stream.Collectors;

    @Component
    public class BookMapper {

        public Book toEntity(BookRequest req) {
            Book b = new Book();
            b.setBookName(req.getBookName());
            b.setImage(req.getImage());
            b.setPublicYear(req.getPublicYear());
            b.setAuthor(req.getAuthor());
            b.setDescription(req.getDescription());
            b.setImportPrice(req.getImportPrice());
            b.setMarketPrice(req.getMarketPrice());
            return b;
        }

        public BookResponse toResponse(Book b) {
            BookResponse res = new BookResponse();
            res.setBookId(b.getBookId());
            res.setBookName(b.getBookName());
            res.setImage(b.getImage());
            res.setPublicYear(b.getPublicYear());
            res.setAuthor(b.getAuthor());
            res.setDescription(b.getDescription());
            res.setImportPrice(b.getImportPrice());
            res.setMarketPrice(b.getMarketPrice());
            return res;
        }

        public void update(Book b, BookRequest req) {
            b.setBookName(req.getBookName());
            b.setImage(req.getImage());
            b.setPublicYear(req.getPublicYear());
            b.setAuthor(req.getAuthor());
            b.setDescription(req.getDescription());
            b.setImportPrice(req.getImportPrice());
            b.setMarketPrice(req.getMarketPrice());
        }
        // Map Book -> BookResponse kèm category
        public static BookResponse toBookResponse(Book book) {
            if (book == null) return null;

            BookResponse response = new BookResponse();
            response.setBookId(book.getBookId());
            response.setBookName(book.getBookName());
            response.setImage(book.getImage());
            response.setPublicYear(book.getPublicYear());
            response.setAuthor(book.getAuthor());
            response.setDescription(book.getDescription());
            response.setImportPrice(book.getImportPrice());
            response.setMarketPrice(book.getMarketPrice());
            // Map danh sách category
            List<CategoryResponse> categories = book.getCategories().stream().map(c -> {
                CategoryResponse cr = new CategoryResponse();
                cr.setCategoryId(c.getId());
                cr.setCategoryName(c.getCategoryName());
                return cr;
            }).collect(Collectors.toList());

            response.setCategories(categories);
            return response;
        }



    }
