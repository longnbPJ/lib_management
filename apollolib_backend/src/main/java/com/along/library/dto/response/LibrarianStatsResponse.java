package com.along.library.dto.response;

import com.along.library.entity.order.BorrowOrderStatus;
import com.along.library.util.TimeRange;
import java.util.List;
import java.util.Map;

import lombok.*;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class LibrarianStatsResponse {
    private TimeRange range;

    private List<BookStatResponse> topBorrowedBooks;
    private List<BookStatResponse> leastBorrowedBooks;
    private List<ReaderStatResponse> topReaders;

    private Long overdueOrderCount;
    private Map<BorrowOrderStatus, Long> orderStatusStats;



}
