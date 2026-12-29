package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BookRequest(
        @NotBlank String title,
        @NotBlank String author,
        @Size(max = 32) String isbn,
        String category,
        String publisher,
        @Min(0) Integer year,
        String description,
        String shelfLocation,
        @Min(1) Integer totalCopies,
        @Min(0) Integer availableCopies,
        String coverUrl
) { }
