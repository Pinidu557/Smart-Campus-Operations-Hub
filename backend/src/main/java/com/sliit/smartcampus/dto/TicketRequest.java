package com.sliit.smartcampus.dto;
import com.sliit.smartcampus.domain.PriorityLevel;
import jakarta.validation.constraints.*;
public record TicketRequest(
  @NotBlank String title,
  @NotNull Long resourceId,
  @NotBlank String category,
  @NotBlank String description,
  @NotNull PriorityLevel priority,
  @NotBlank String preferredContact,
  String imageAttachment1,
  String imageAttachment2,
  String imageAttachment3
) {}
