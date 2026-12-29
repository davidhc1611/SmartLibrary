package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

public record UserProfileUpdateRequest(
        @NotBlank @Size(max = 255) String fullName,
        @NotBlank @Size(min = 3, max = 40) @Pattern(regexp = "[A-Za-z0-9._-]+") String username,
        @Size(max = 40) String phone,
        @Size(max = 1_250_000) String avatarData,
        boolean notifyApprovals,
        boolean notifyDueSoon,
        boolean notifyFines
) { }
