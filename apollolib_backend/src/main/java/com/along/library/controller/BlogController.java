package com.along.library.controller;

import com.along.library.dto.request.BlogRequest;
import com.along.library.dto.response.BlogCommentResponse;
import com.along.library.dto.response.BlogResponse;
import com.along.library.entity.account.Account;
import com.along.library.mapper.BlogMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.service.BlogCommentService;
import com.along.library.service.BlogService;
import com.along.library.service.UploadImageFile;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/blogs")
@RequiredArgsConstructor
public class BlogController {

    private final BlogService blogService;
    private final AccountRepository accountRepository;
    private final BlogMapper blogMapper;
    private final BlogCommentService commentService;
    private final UploadImageFile uploadImageFile;
    @PostMapping
    public BlogResponse createBlog(@RequestBody BlogRequest request) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();

        Account author = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new RuntimeException("Author not found"));

        return blogService.addBlog(request, author.getAccountId());
    }

    @PutMapping("/{id}")
    public BlogResponse updateBlog(
            @PathVariable Integer id,
            @RequestBody BlogRequest request) {

        return blogService.updateBlog(id, request);
    }

    @DeleteMapping("/{id}")
    public String deleteBlog(@PathVariable Integer id) {
        blogService.deleteBlog(id);
        return "Deleted blog with ID " + id;
    }

    @GetMapping
    public List<BlogResponse> getAllBlogs() {
        return blogService.getAllBlog();
    }

    @GetMapping("/{id}")
    public BlogResponse getBlogById(@PathVariable Integer id) {
        return blogService.getBlogById(id);
    }

    @PostMapping("/{blogId}/comments")
    public BlogCommentResponse addComment(
            @PathVariable Integer blogId,
            @RequestBody Map<String, Object> payload) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();

        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        String commentText = (String) payload.get("comment");

        return commentService.addComment(blogId, account.getAccountId(), commentText);
    }
    @GetMapping("/{blogId}/comments")
    public List<BlogCommentResponse> getComments(@PathVariable Integer blogId) {
        return commentService.getCommentsByBlogId(blogId);
    }

    @DeleteMapping("/{blogId}/comments/{commentId}")
    public ResponseEntity<?> deleteComment(
            @PathVariable Integer blogId,
            @PathVariable Integer commentId) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();

        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        commentService.deleteComment(commentId, account.getAccountId());

        return ResponseEntity.ok("Comment deleted successfully");
    }

    @PutMapping("/{blogId}/comments/{commentId}")
    public BlogCommentResponse updateComment(
            @PathVariable Integer blogId,
            @PathVariable Integer commentId,
            @RequestBody Map<String, Object> payload) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();

        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new RuntimeException("Account not found"));

        String newText = (String) payload.get("comment");

        return commentService.updateComment(commentId, account.getAccountId(), newText);
    }


    @PostMapping("/upload")
    public Map<String, Object> uploadImage(@RequestParam("upload") MultipartFile file) throws IOException {
        String url = uploadImageFile.upload(file);

        Map<String, Object> response = new HashMap<>();
        response.put("uploaded", true);
        response.put("url", url);

        return response;
    }

}
