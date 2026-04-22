package com.sliit.smartcampus.dto;
import com.sliit.smartcampus.domain.ResourceStatus;
import com.sliit.smartcampus.domain.ResourceType;
import jakarta.validation.constraints.*;
public record ResourceRequest(
  @NotBlank String name,
  @NotNull ResourceType type,
  @Min(1) Integer capacity,
  @NotBlank String location,
  @NotBlank String availabilityWindow,
  @NotNull ResourceStatus status
) {}
