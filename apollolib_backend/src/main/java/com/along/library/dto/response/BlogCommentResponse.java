package com.along.library.dto.response;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BlogCommentResponse {
    private Integer commentId;
    private Integer blogId;
    private Integer accountId;
    private String accountName;
    private String comment;
    private LocalDateTime createdAt;
}