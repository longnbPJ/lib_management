package com.along.library.dto.response;
import lombok.*;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class BorrowedBookItemResponse {
    private Integer copyId;
    private Integer bookId;
    private String bookName;
    private String image;
    private LocalDateTime borrowedDate;
}
