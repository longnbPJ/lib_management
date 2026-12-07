package com.along.library.util;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;

public class DateRangeUtil {
    public static LocalDateTime[] getDateRange(TimeRange range) {
        LocalDateTime to = LocalDateTime.now(); // now
        LocalDateTime from;

        switch (range) {
            case LAST_7_DAYS:
                from = to.minusDays(7);
                break;
            case LAST_30_DAYS:
                from = to.minusDays(30);
                break;
            case CURRENT_MONTH:
                LocalDate today = LocalDate.now();
                LocalDate startOfMonth = today.withDayOfMonth(1);
                LocalDate startOfNextMonth = startOfMonth.plusMonths(1);
                from = startOfMonth.atStartOfDay();
                to = startOfNextMonth.atStartOfDay();
                break;
            case CURRENT_YEAR:
                LocalDate startOfYear = LocalDate.now().with(TemporalAdjusters.firstDayOfYear());
                LocalDate startOfNextYear = startOfYear.plusYears(1);
                from = startOfYear.atStartOfDay();
                to = startOfNextYear.atStartOfDay();
                break;
            default:
                from = to.minusDays(7);
        }
        return new LocalDateTime[]{from, to};
    }
}
