package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AdminProfileUpdateRequest(
        @NotBlank @Size(max = 255) String fullName,
        @NotBlank @Email @Size(max = 255) String email,
        @Size(max = 40) String phone,
        @NotBlank @Size(max = 200) String libraryName,
        @NotBlank @Email @Size(max = 255) String contactEmail,
        @Size(max = 40) String libraryPhone,
        @Size(max = 500) String address,
        @Size(max = 255) String website,
        @Size(max = 1000) String description,
        @Size(max = 8000000) String logoData
) { }
