package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.domain.Contact;
import com.sliit.smartcampus.dto.ContactRequest;
import com.sliit.smartcampus.service.ContactService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/contact")
public class ContactController {
    private final ContactService contactService;

    public ContactController(ContactService contactService) {
        this.contactService = contactService;
    }

    @PostMapping
    public ResponseEntity<?> submit(@Valid @RequestBody ContactRequest request) {
        Contact contact = contactService.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(contact);
    }
}
