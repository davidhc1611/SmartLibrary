package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record LoginOtpRequest(@NotBlank String username, @NotBlank @Pattern(regexp = "\\d{6}") String code) { }
