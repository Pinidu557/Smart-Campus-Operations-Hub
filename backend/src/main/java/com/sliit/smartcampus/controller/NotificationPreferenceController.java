package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.domain.NotificationPreference;
import com.sliit.smartcampus.repository.AppUserRepository;
import com.sliit.smartcampus.repository.NotificationPreferenceRepository;
import com.sliit.smartcampus.security.SecurityUtils;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notification-preferences")
public class NotificationPreferenceController {
    private final NotificationPreferenceRepository preferenceRepository;
    private final AppUserRepository userRepository;

    public NotificationPreferenceController(NotificationPreferenceRepository preferenceRepository, AppUserRepository userRepository) {
        this.preferenceRepository = preferenceRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyPreferences() {
        AppUser currentUser = SecurityUtils.getCurrentUser(userRepository);
        NotificationPreference preference = preferenceRepository.findByUser(currentUser)
            .orElseGet(() -> {
                NotificationPreference newPreference = new NotificationPreference(currentUser);
                return preferenceRepository.save(newPreference);
            });
        return ResponseEntity.ok(preference);
    }

    @PatchMapping("/me")
    public ResponseEntity<?> updateMyPreferences(@RequestBody PreferenceUpdateRequest request) {
        AppUser currentUser = SecurityUtils.getCurrentUser(userRepository);
        NotificationPreference preference = preferenceRepository.findByUser(currentUser)
            .orElseGet(() -> new NotificationPreference(currentUser));
        
        if (request.getBookingEnabled() != null) {
            preference.setBookingEnabled(request.getBookingEnabled());
        }
        if (request.getTicketStatusEnabled() != null) {
            preference.setTicketStatusEnabled(request.getTicketStatusEnabled());
        }
        if (request.getCommentEnabled() != null) {
            preference.setCommentEnabled(request.getCommentEnabled());
        }
        
        NotificationPreference saved = preferenceRepository.save(preference);
        return ResponseEntity.ok(saved);
    }

    public static class PreferenceUpdateRequest {
        private Boolean bookingEnabled;
        private Boolean ticketStatusEnabled;
        private Boolean commentEnabled;

        public Boolean getBookingEnabled() { return bookingEnabled; }
        public void setBookingEnabled(Boolean bookingEnabled) { this.bookingEnabled = bookingEnabled; }
        public Boolean getTicketStatusEnabled() { return ticketStatusEnabled; }
        public void setTicketStatusEnabled(Boolean ticketStatusEnabled) { this.ticketStatusEnabled = ticketStatusEnabled; }
        public Boolean getCommentEnabled() { return commentEnabled; }
        public void setCommentEnabled(Boolean commentEnabled) { this.commentEnabled = commentEnabled; }
    }
}
