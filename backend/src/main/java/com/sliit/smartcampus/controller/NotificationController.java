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
        var currentUser = SecurityUtils.getCurrentUser(userRepository);
        return ResponseEntity.ok(service.getForUser(currentUser.getId()));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable(value = "id") Long id) { return ResponseEntity.ok(service.markRead(id)); }
}
