package com.sliit.smartcampus.dto;

import jakarta.validation.constraints.*;

public record ContactRequest(
  @NotBlank String name,
  @NotBlank @Email String email,
  @NotBlank String subject,
  @NotBlank @Size(max = 2000) String message
) {}
