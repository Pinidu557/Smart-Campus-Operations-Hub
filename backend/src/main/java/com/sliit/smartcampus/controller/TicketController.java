package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.dto.*;
import com.sliit.smartcampus.repository.AppUserRepository;
import com.sliit.smartcampus.security.SecurityUtils;
import com.sliit.smartcampus.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {
    private final TicketService service;
    private final AppUserRepository userRepository;

    public TicketController(TicketService service, AppUserRepository userRepository) {
        this.service = service;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<?> getTickets() {
        return ResponseEntity.ok(service.getTickets(SecurityUtils.getCurrentUser(userRepository)));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody TicketRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request, SecurityUtils.getCurrentUser(userRepository)));
    }

    @PatchMapping("/{id}/assign")
    public ResponseEntity<?> assign(@PathVariable Long id, @Valid @RequestBody AssignTicketRequest request) {
        return ResponseEntity.ok(service.assign(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @Valid @RequestBody TicketStatusRequest request) {
        return ResponseEntity.ok(service.updateStatus(id, request));
    }

    @GetMapping("/{ticketId}/comments")
    public ResponseEntity<?> getComments(@PathVariable(name = "ticketId") Long ticketId) { return ResponseEntity.ok(service.getComments(ticketId)); }

    @PostMapping("/{ticketId}/comments")
    public ResponseEntity<?> addComment(@PathVariable(name = "ticketId") Long ticketId, @Valid @RequestBody CommentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addComment(ticketId, request, SecurityUtils.getCurrentUser(userRepository)));
    }

    @PutMapping("/{ticketId}/comments/{commentId}")
    public ResponseEntity<?> updateComment(@PathVariable(name = "ticketId") Long ticketId, @PathVariable(name = "commentId") Long commentId, @Valid @RequestBody CommentRequest request) {
        return ResponseEntity.ok(service.updateComment(ticketId, commentId, request, SecurityUtils.getCurrentUser(userRepository)));
    }

    @DeleteMapping("/{ticketId}/comments/{commentId}")
    public ResponseEntity<Void> deleteComment(@PathVariable(name = "ticketId") Long ticketId, @PathVariable(name = "commentId") Long commentId) {
        service.deleteComment(ticketId, commentId, SecurityUtils.getCurrentUser(userRepository));
        return ResponseEntity.noContent().build();
    }
}
