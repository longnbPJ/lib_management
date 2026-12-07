package com.along.library.entity.blog;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.along.library.entity.account.Account;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "blog")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class Blog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "blog_id")
    private Integer blogId;
    @ManyToOne
    @JoinColumn(name = "author_id", referencedColumnName = "account_id", nullable = false)
    private Account author;
    @Column(name = "title")
    private String title;
    @Column(name="content")
    private String content;
    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();
    @OneToMany(mappedBy = "blog", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<BlogComment> comments = new ArrayList<>();
}
