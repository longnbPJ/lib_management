package com.along.library.dto.request;

import lombok.Data;

import java.util.List;

@Data
public class NotificationSendRequest {
    private String title;
    private String content;

    // reader / librarian / all / custom
    private String targetGroup;

    // nếu custom => gửi cho các accountId này
    private List<Integer> customAccountIds;
}
