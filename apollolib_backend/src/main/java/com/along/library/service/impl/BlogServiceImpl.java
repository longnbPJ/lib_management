package com.along.library.service.impl;

import com.along.library.dto.request.BlogRequest;
import com.along.library.dto.response.BlogCommentResponse;
import com.along.library.dto.response.BlogResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.blog.Blog;
import com.along.library.mapper.BlogMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.BlogCommentRepository;
import com.along.library.repository.BlogRepository;
import com.along.library.service.BlogService;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BlogServiceImpl implements BlogService {

    private final BlogRepository blogRepository;
    private final AccountRepository accountRepository;
    private final BlogMapper blogMapper;
    private final BlogCommentRepository commentRepository;

    @Override
    @PreAuthorize("hasRole('LIBRARIAN')")
    public BlogResponse addBlog(BlogRequest req, Integer authorId) {

        Account author = accountRepository.findById(authorId)
                .orElseThrow(() -> new EntityNotFoundException("Author not found"));

        Blog blog = blogMapper.toEntity(req);
        blog.setAuthor(author);
        blog.setCreatedAt(LocalDateTime.now());
        blog.setUpdatedAt(LocalDateTime.now());
        blogRepository.save(blog);

        return blogMapper.toResponse(blog);
    }

    @Override
    @PreAuthorize("hasRole('LIBRARIAN')")
    public BlogResponse updateBlog(Integer id, BlogRequest req) {

        Blog blog = blogRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Blog not found"));

        // cập nhật tương ứng
        blog.setTitle(req.getTitle());
        blog.setContent(req.getContent());
        blog.setUpdatedAt(LocalDateTime.now());

        blogRepository.save(blog);

        return blogMapper.toResponse(blog);
    }


    @Override
    @Transactional
    @PreAuthorize("hasRole('LIBRARIAN')")
    public void deleteBlog(Integer id) {

        Blog blog = blogRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Blog not exist"));

        blogRepository.delete(blog);
    }

    @Override
    public List<BlogResponse> getAllBlog() {
        return blogRepository.findAll()
                .stream()
                .map(blogMapper::toResponse)
                .toList();
    }

    @Override
    public BlogResponse getBlogById(Integer id) {
        Blog blog = blogRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Blog not found"));

        BlogResponse res = blogMapper.toResponse(blog);

        List<BlogCommentResponse> comments = commentRepository.findByBlog_BlogId(id)
                .stream()
                .map(c -> BlogCommentResponse.builder()
                        .commentId(c.getCommentId())
                        .blogId(c.getBlog().getBlogId())
                        .accountId(c.getAccount().getAccountId())
                        .accountName(c.getAccount().getFullName())
                        .comment(c.getComment())
                        .createdAt(c.getCreatedAt())
                        .build()
                ).toList();

        res.setComments(comments);
        return res;
    }


}
