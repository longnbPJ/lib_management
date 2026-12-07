package com.along.library.dto.response;
import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class ReaderStatResponse {
    private Long accountId;
    private String fullName;
    private String email;
    private Long totalBorrowedBooks;
}
