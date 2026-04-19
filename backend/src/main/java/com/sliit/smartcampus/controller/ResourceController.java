package com.sliit.smartcampus.controller;

import com.sliit.smartcampus.dto.ResourceRequest;
import com.sliit.smartcampus.service.ResourceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {
    private final ResourceService service;
    public ResourceController(ResourceService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<?> getAll() { return ResponseEntity.ok(service.findAll()); }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable(value = "id") Long id) { return ResponseEntity.ok(service.findById(id)); }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> create(@Valid @RequestBody ResourceRequest request) { return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request)); }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> update(@PathVariable(value = "id") Long id, @Valid @RequestBody ResourceRequest request) { return ResponseEntity.ok(service.update(id, request)); }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable(value = "id") Long id) { service.delete(id); return ResponseEntity.noContent().build(); }
}
