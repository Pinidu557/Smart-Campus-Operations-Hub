package com.sliit.smartcampus.dto;
import com.sliit.smartcampus.domain.ResourceStatus;
import jakarta.validation.constraints.*;
public record ResourceRequest(
  @NotBlank String name,
  @NotBlank String type,
  @Min(1) Integer capacity,
  @NotBlank String location,
  @NotBlank String availabilityWindow,
  @NotNull ResourceStatus status
) {}
