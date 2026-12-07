package com.along.library.service;

import com.along.library.dto.response.BlogCommentResponse;

import java.util.List;

public interface BlogCommentService {
    BlogCommentResponse addComment(Integer blogId, Integer accountId, String commentText);

    List<BlogCommentResponse> getCommentsByBlogId(Integer blogId);
    void deleteComment(Integer commentId, Integer accountId);
    BlogCommentResponse updateComment(Integer commentId, Integer accountId, String newContent);

}