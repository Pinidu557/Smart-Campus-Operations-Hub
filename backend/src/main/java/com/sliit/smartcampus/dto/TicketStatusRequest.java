package com.sliit.smartcampus.dto;
import com.sliit.smartcampus.domain.TicketStatus;
import jakarta.validation.constraints.NotNull;
public record TicketStatusRequest(@NotNull TicketStatus status, String resolutionNotes) {}
