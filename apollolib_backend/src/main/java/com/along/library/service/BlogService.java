package com.along.library.service;


import com.along.library.dto.request.BlogRequest;
import com.along.library.dto.response.BlogResponse;

import java.util.List;

public interface BlogService {

    BlogResponse addBlog(BlogRequest req, Integer authorId);

    BlogResponse updateBlog(Integer id, BlogRequest req);

    void deleteBlog(Integer id);

    List<BlogResponse> getAllBlog();

    BlogResponse getBlogById(Integer id);
}