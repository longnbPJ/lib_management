package com.along.library.repository;

import com.along.library.entity.blog.BlogComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BlogCommentRepository extends JpaRepository<BlogComment, Integer> {
    List<BlogComment> findByBlog_BlogId(Integer blogId);
}
