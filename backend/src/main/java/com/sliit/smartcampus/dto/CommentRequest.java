package com.sliit.smartcampus.dto;
import jakarta.validation.constraints.NotBlank;
public record CommentRequest(@NotBlank String content) {}
