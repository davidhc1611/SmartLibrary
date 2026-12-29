package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EmailChangeRequest(@NotBlank @Email @Size(max = 255) String email) { }
