package com.sliit.smartcampus.dto;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
public record BookingRequest(
  @NotNull Long resourceId,
  @NotNull LocalDateTime startTime,
  @NotNull LocalDateTime endTime,
  @NotBlank String purpose,
  @Min(1) Integer expectedAttendees
) {}
