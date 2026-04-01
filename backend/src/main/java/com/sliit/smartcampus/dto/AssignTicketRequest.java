package com.sliit.smartcampus.dto;
import jakarta.validation.constraints.NotNull;
public record AssignTicketRequest(@NotNull Long technicianUserId) {}
