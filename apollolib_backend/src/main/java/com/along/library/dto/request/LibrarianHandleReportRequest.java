package com.along.library.dto.request;

import lombok.Data;

@Data
public class LibrarianHandleReportRequest {

    // clean / hide / delete
    private String action;

    // ly do hien thi cho chu review (neu null thi dung reason trong report)
    private String customReason;
}