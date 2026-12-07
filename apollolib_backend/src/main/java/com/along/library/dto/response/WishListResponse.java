package com.along.library.dto.response;

import java.time.LocalDateTime;
@lombok.Data
public class WishListResponse {
    private Integer wishListId;
    private Integer accountId;
    private Integer bookId;
    private String bookName;
    private String author;
    private String image;
    private LocalDateTime addedAt;
    private Long availableCopies;
}
