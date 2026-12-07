package com.along.library.repository;

import com.along.library.entity.notification.NotificationRecipient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRecipientRepository extends JpaRepository<NotificationRecipient, Integer> {

    List<NotificationRecipient> findByAccountAccountIdOrderByCreatedAtDesc(Integer accountId);

    List<NotificationRecipient> findByNotificationNotificationId(Integer notificationId);
}
