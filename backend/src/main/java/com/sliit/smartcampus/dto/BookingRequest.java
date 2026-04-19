package com.sliit.smartcampus.dto;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
public record BookingRequest(
  @NotNull Long resourceId,
  @NotNull @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime startTime,
  @NotNull @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm") LocalDateTime endTime,
  @NotBlank String purpose,
  @Min(1) Integer expectedAttendees
) {}
