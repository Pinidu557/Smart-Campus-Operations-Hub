package com.sliit.smartcampus.dto;
import com.sliit.smartcampus.domain.PriorityLevel;
import jakarta.validation.constraints.*;

public record TicketRequest(
  @NotBlank(message = "Title is required")
  @Size(min = 3, max = 100, message = "Title must be between 3 and 100 characters")
  @Pattern(regexp = ".*[a-zA-Z]+.*", message = "Title must contain at least one letter")
  String title,
  @NotNull(message = "Resource is required")
  Long resourceId,
  @NotBlank(message = "Category is required")
  @Size(max = 50, message = "Category must not exceed 50 characters")
  String category,
  @NotBlank(message = "Description is required")
  @Size(min = 10, max = 1200, message = "Description must be between 10 and 1200 characters")
  @Pattern(regexp = ".*[a-zA-Z]+.*", message = "Description must contain at least one letter")
  String description,
  @NotNull(message = "Priority is required")
  PriorityLevel priority,
  @NotBlank(message = "Email address must be a valid email (example@gmail.com)")
  @Pattern(regexp = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$", message = "Email address must be a valid email (example@gmail.com)")
  String preferredContact,
  String imageAttachment1,
  String imageAttachment2,
  String imageAttachment3
) {}
