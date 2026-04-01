package com.sliit.smartcampus.dto;
import jakarta.validation.constraints.NotBlank;
public record BookingDecisionRequest(boolean approved, @NotBlank String reason) {}
