package com.along.library.dto.request;

import jakarta.validation.constraints.NotNull;

public class BlogDeleteRequest {

    @NotNull(message = "Blog ID cannot be null")
    private Integer blogId;

    public Integer getBlogId() {
        return blogId;
    }

    public void setBlogId(Integer blogId) {
        this.blogId = blogId;
    }
}
