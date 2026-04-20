package com.sliit.smartcampus.service;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.domain.Notification;
import com.sliit.smartcampus.domain.NotificationPreference;
import com.sliit.smartcampus.exception.NotFoundException;
import com.sliit.smartcampus.repository.NotificationPreferenceRepository;
import com.sliit.smartcampus.repository.NotificationRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;

    public NotificationService(NotificationRepository notificationRepository, NotificationPreferenceRepository preferenceRepository) {
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
    }

    public void notify(AppUser recipient, String message) {
        Notification notification = new Notification();
        notification.setRecipient(recipient);
        notification.setMessage(message);
        notification.setRead(false);
        notification.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    public enum NotificationType {
        BOOKING,
        TICKET_STATUS,
        COMMENT
    }

    public void notify(AppUser recipient, String message, NotificationType type) {
        NotificationPreference preference = preferenceRepository.findByUser(recipient).orElse(null);
        
        if (preference == null) {
            notify(recipient, message);
            return;
        }

        boolean shouldNotify = switch (type) {
            case BOOKING -> preference.isBookingEnabled();
            case TICKET_STATUS -> preference.isTicketStatusEnabled();
            case COMMENT -> preference.isCommentEnabled();
        };

        if (shouldNotify) {
            notify(recipient, message);
        }
    }

    public List<Notification> getForUser(Long userId) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId);
    }

    public Notification markRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Notification not found"));
        notification.setRead(true);
        return notificationRepository.save(notification);
    }
}
