package com.along.library.service.impl;

import com.along.library.dto.response.BookStatResponse;
import com.along.library.dto.response.LibrarianStatsResponse;
import com.along.library.dto.response.ReaderStatResponse;
import com.along.library.entity.order.BorrowOrderStatus;
import com.along.library.repository.BorrowOrderRepository;
import com.along.library.service.LibrarianStatsService;
import com.along.library.util.DateRangeUtil;
import com.along.library.util.TimeRange;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class LibrarianStatsServiceImpl implements LibrarianStatsService {
    private final BorrowOrderRepository borrowOrderRepository;

    @Override
    public LibrarianStatsResponse getStats(TimeRange range) {

        LocalDateTime[] rangeArr = DateRangeUtil.getDateRange(range);
        LocalDateTime fromDate = rangeArr[0];
        LocalDateTime toDate   = rangeArr[1];

        List<BookStatResponse> topBorrowedBooks = borrowOrderRepository
                .findTopBorrowedBooks(fromDate, toDate)
                .stream()
                .map(this::mapBookRow)
                .toList();

        List<BookStatResponse> leastBorrowedBooks = borrowOrderRepository
                .findLeastBorrowedBooks(fromDate, toDate)
                .stream()
                .map(this::mapBookRow)
                .toList();

        List<ReaderStatResponse> topReaders = borrowOrderRepository
                .findTopReaders(fromDate, toDate)
                .stream()
                .map(this::mapReaderRow)
                .toList();

        Long overdueOrderCount = borrowOrderRepository.countOverdueOrders(fromDate, toDate);
        if (overdueOrderCount == null) overdueOrderCount = 0L;

        // =============================
        //   LẤY ORDER STATUS STAT
        // =============================
        List<Object[]> orderStatusRaw =
                borrowOrderRepository.countOrdersByStatus(fromDate, toDate);

        Map<BorrowOrderStatus, Long> orderStatusStats = new LinkedHashMap<>();

        for (Object[] row : orderStatusRaw) {

            Object statusObj = row[0];
            BorrowOrderStatus status;

            if (statusObj instanceof BorrowOrderStatus) {
                status = (BorrowOrderStatus) statusObj;
            } else {
                status = BorrowOrderStatus.valueOf(statusObj.toString());
            }

            Long count = row[1] != null ? ((Number) row[1]).longValue() : 0L;

            orderStatusStats.put(status, count);
        }

        // =============================
        //   TRẢ VỀ RESPONSE
        // =============================
        return LibrarianStatsResponse.builder()
                .range(range)
                .topBorrowedBooks(topBorrowedBooks)
                .leastBorrowedBooks(leastBorrowedBooks)
                .topReaders(topReaders)
                .overdueOrderCount(overdueOrderCount)
                .orderStatusStats(orderStatusStats)   // ⭐ QUAN TRỌNG — thêm dòng này!
                .build();
    }

    private BookStatResponse mapBookRow(Object[] row) {
        return BookStatResponse.builder()
                .bookId(row[0] != null ? ((Number) row[0]).longValue() : null)
                .bookName((String) row[1])
                .borrowCount(row[2] != null ? ((Number) row[2]).longValue() : 0L)
                .build();
    }

    private ReaderStatResponse mapReaderRow(Object[] row) {
        return ReaderStatResponse.builder()
                .accountId(row[0] != null ? ((Number) row[0]).longValue() : null)
                .fullName((String) row[1])
                .email((String) row[2])
                .totalBorrowedBooks(row[3] != null ? ((Number) row[3]).longValue() : 0L)
                .build();
    }
}
