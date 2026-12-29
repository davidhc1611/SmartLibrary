package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record TwoFactorUpdateRequest(boolean enabled, String currentPassword, @Pattern(regexp = "\\d{6}") String code) { }
