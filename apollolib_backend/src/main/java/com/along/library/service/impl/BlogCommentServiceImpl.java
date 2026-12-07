package com.along.library.service.impl;

import com.along.library.dto.response.BlogCommentResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.blog.Blog;
import com.along.library.entity.blog.BlogComment;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.BlogCommentRepository;
import com.along.library.repository.BlogRepository;
import com.along.library.service.BlogCommentService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BlogCommentServiceImpl implements BlogCommentService {

    private final BlogRepository blogRepository;
    private final AccountRepository accountRepository;
    private final BlogCommentRepository commentRepository;

    @Override
    public BlogCommentResponse addComment(Integer blogId, Integer accountId, String commentText) {

        Blog blog = blogRepository.findById(blogId)
                .orElseThrow(() -> new RuntimeException("Blog not found"));

        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        BlogComment comment = BlogComment.builder()
                .blog(blog)
                .account(account)
                .comment(commentText)
                .createdAt(LocalDateTime.now())
                .build();

        BlogComment saved = commentRepository.save(comment);

        return BlogCommentResponse.builder()
                .commentId(saved.getCommentId())
                .blogId(blogId)
                .accountId(accountId)
                .accountName(account.getFullName())
                .comment(saved.getComment())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    @Override
    public List<BlogCommentResponse> getCommentsByBlogId(Integer blogId) {

        List<BlogComment> comments = commentRepository.findByBlog_BlogId(blogId);

        return comments.stream()
                .map(c -> BlogCommentResponse.builder()
                        .commentId(c.getCommentId())
                        .blogId(c.getBlog().getBlogId())
                        .accountId(c.getAccount().getAccountId())
                        .accountName(c.getAccount().getFullName())
                        .comment(c.getComment())
                        .createdAt(c.getCreatedAt())
                        .build()
                )
                .toList();
    }
    @Override
    public void deleteComment(Integer commentId, Integer accountId) {

        BlogComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        Account actor = accountRepository.findById(accountId)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        boolean isOwner = comment.getAccount().getAccountId().equals(accountId);
        boolean isStaff = actor.getRole().getRoleName().equals("admin")
                || actor.getRole().getRoleName().equals("librarian");

        if (!isOwner && !isStaff) {
            throw new RuntimeException("Bạn không có quyền xóa comment này");
        }

        commentRepository.delete(comment);
    }
    @Override
    public BlogCommentResponse updateComment(Integer commentId, Integer accountId, String newText) {

        BlogComment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getAccount().getAccountId().equals(accountId)) {
            throw new RuntimeException("Bạn không phải chủ comment, không thể chỉnh sửa");
        }

        comment.setComment(newText);
        comment.setCreatedAt(LocalDateTime.now());

        BlogComment saved = commentRepository.save(comment);

        return BlogCommentResponse.builder()
                .commentId(saved.getCommentId())
                .blogId(saved.getBlog().getBlogId())
                .accountId(saved.getAccount().getAccountId())
                .accountName(saved.getAccount().getFullName())
                .comment(saved.getComment())
                .createdAt(saved.getCreatedAt())
                .build();
    }

}