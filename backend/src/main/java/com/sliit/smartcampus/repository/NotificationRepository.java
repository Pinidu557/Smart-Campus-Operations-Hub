package com.sliit.smartcampus.repository;
import com.sliit.smartcampus.domain.*;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface NotificationRepository extends JpaRepository<Notification, Long> {
  List<Notification> findByRecipientIdOrderByCreatedAtDesc(Long recipientId);
  long countByRecipientIdAndReadFalse(Long recipientId);
}
