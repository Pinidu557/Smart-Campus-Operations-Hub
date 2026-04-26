package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.domain.AppUser;
import com.sliit.smartcampus.domain.Role;
import com.sliit.smartcampus.dto.BookingDecisionRequest;
import com.sliit.smartcampus.dto.BookingRequest;
import com.sliit.smartcampus.repository.AppUserRepository;
import com.sliit.smartcampus.security.SecurityUtils;
import com.sliit.smartcampus.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService service;
    private final AppUserRepository userRepository;
    public BookingController(BookingService service, AppUserRepository userRepository) { this.service = service; this.userRepository = userRepository; }

    @GetMapping
    public ResponseEntity<?> getBookings() {
        AppUser currentUser = SecurityUtils.getCurrentUser(userRepository);
        return ResponseEntity.ok(service.getBookings(currentUser));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody BookingRequest request) {
        AppUser currentUser = SecurityUtils.getCurrentUser(userRepository);
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request, currentUser));
    }

    @PatchMapping("/{id}/decision")
    public ResponseEntity<?> decide(@PathVariable(value = "id") Long id, @Valid @RequestBody BookingDecisionRequest request) {
        return ResponseEntity.ok(service.decide(id, request));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable(value = "id") Long id) {
        AppUser currentUser = SecurityUtils.getCurrentUser(userRepository);
        return ResponseEntity.ok(service.cancel(id, currentUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable(value = "id") Long id) {
        AppUser currentUser = SecurityUtils.getCurrentUser(userRepository);
        service.delete(id, currentUser);
        return ResponseEntity.noContent().build();
    }
}
