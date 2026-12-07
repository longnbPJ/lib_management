package com.along.library.mapper;

import com.along.library.dto.request.BlogRequest;
import com.along.library.dto.response.BlogResponse;
import com.along.library.dto.response.BlogCommentResponse;
import com.along.library.entity.blog.Blog;
import com.along.library.entity.blog.BlogComment;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface BlogMapper {

    @Mapping(target = "blogId", ignore = true)
    @Mapping(target = "author", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    Blog toEntity(BlogRequest req);

    @Mapping(target = "author", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntity(@MappingTarget Blog blog, BlogRequest req);

    @Mapping(source = "account.fullName", target = "accountName")
    BlogCommentResponse toCommentResponse(BlogComment comment);

    @Mapping(source = "author.fullName", target = "authorName")
    @Mapping(source = "comments", target = "comments")
    BlogResponse toResponse(Blog blog);
}

