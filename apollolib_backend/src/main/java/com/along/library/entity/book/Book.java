    package com.along.library.entity.book;

    import com.along.library.entity.cart.Category;
    import jakarta.persistence.*;
    import lombok.Data;
    import lombok.NoArgsConstructor;

    import java.math.BigDecimal;
    import java.util.ArrayList;
    import java.util.List;

    @Entity
    @Table(name = "book")
    @NoArgsConstructor
    @Data
    public class Book {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        @Column(name = "book_id")
        private Integer bookId;

        @Column(name = "book_name")
        private String bookName;

        @Column(name = "image")
        private String image;

        @Column(name = "public_year")
        private Integer publicYear;

        @Column(name = "author")
        private String author;

        @Column(name = "description")
        private String description;

        @Column(name = "import_price")
        private BigDecimal importPrice;

        @Column(name = "market_price")
        private BigDecimal marketPrice;

        @ManyToMany
        @JoinTable(
                name = "book_category",
                joinColumns = @JoinColumn(name = "book_id"),
                inverseJoinColumns = @JoinColumn(name = "category_id")
        )
        private List<Category> categories = new ArrayList<>();
    }

