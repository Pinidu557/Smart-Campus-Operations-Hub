package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.repository.AppUserRepository;
import com.sliit.smartcampus.security.SecurityUtils;
import com.sliit.smartcampus.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService service;
    private final AppUserRepository userRepository;
    public NotificationController(NotificationService service, AppUserRepository userRepository) { this.service = service; this.userRepository = userRepository; }

    @GetMapping
    public ResponseEntity<?> getNotifications() {
        return ResponseEntity.ok(service.getForUser(SecurityUtils.getCurrentUser(userRepository).getId()));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<?> getUnreadCount() {
        return ResponseEntity.ok(service.getUnreadCount(SecurityUtils.getCurrentUser(userRepository).getId()));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable Long id) { return ResponseEntity.ok(service.markRead(id)); }

    @PatchMapping("/read-all")
    public ResponseEntity<?> markAllRead() {
        service.markAllRead(SecurityUtils.getCurrentUser(userRepository).getId());
        return ResponseEntity.ok().build();
    }
}
