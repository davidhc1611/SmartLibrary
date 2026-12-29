package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record EmailChangeConfirmRequest(@NotBlank @Email String email, @NotBlank @Pattern(regexp = "\\d{6}") String code) { }
