package com.along.library.dto.response;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder

public class BookStatResponse {
    private Long bookId;
    private String bookName;
    private Long borrowCount;

}
