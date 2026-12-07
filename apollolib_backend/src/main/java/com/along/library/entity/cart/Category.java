package com.along.library.entity.cart;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.along.library.entity.book.Book;
import jakarta.persistence.*;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "category")
@Data
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "category_id")
    private Integer id;

    @Column(name = "category_name")
    private String categoryName;

    @ManyToMany(mappedBy = "categories")
    @JsonIgnore
    private List<Book> books = new ArrayList<>();
    @ManyToOne
    @JoinColumn(name = "parent_id")
    private CategoryParent parent;

}

