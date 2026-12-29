package com.smartlibrary.auth_service.Backend.controller;

import com.smartlibrary.auth_service.Backend.dto.AdminProfileUpdateRequest;
import com.smartlibrary.auth_service.Backend.entity.LibrarySettings;
import com.smartlibrary.auth_service.Backend.entity.User;
import com.smartlibrary.auth_service.Backend.repository.LibrarySettingsRepository;
import com.smartlibrary.auth_service.Backend.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/profile")
@PreAuthorize("hasRole('ADMIN')")
public class AdminProfileController {
    private static final long SETTINGS_ID = 1L;
    private final UserRepository users;
    private final LibrarySettingsRepository settings;

    public AdminProfileController(UserRepository users, LibrarySettingsRepository settings) {
        this.users = users;
        this.settings = settings;
    }

    @GetMapping
    public Map<String, Object> getProfile(Authentication authentication) {
        User admin = findAdmin(authentication.getName());
        LibrarySettings library = getOrCreateSettings();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("id", admin.getId());
        result.put("username", admin.getUsername());
        result.put("fullName", admin.getFullName());
        result.put("email", admin.getEmail());
        result.put("phone", admin.getPhone() == null ? "" : admin.getPhone());
        result.put("libraryName", library.getLibraryName());
        result.put("contactEmail", library.getContactEmail());
        result.put("libraryPhone", library.getPhone() == null ? "" : library.getPhone());
        result.put("address", library.getAddress() == null ? "" : library.getAddress());
        result.put("website", library.getWebsite() == null ? "" : library.getWebsite());
        result.put("description", library.getDescription() == null ? "" : library.getDescription());
        result.put("logoData", library.getLogoData() == null ? "" : library.getLogoData());
        return result;
    }

    @PutMapping
    public Map<String, Object> updateProfile(@Valid @RequestBody AdminProfileUpdateRequest request, Authentication authentication) {
        User admin = findAdmin(authentication.getName());
        if (!admin.getEmail().equalsIgnoreCase(request.email()) && users.existsByEmail(request.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya está registrado en otra cuenta.");
        }
        admin.setFullName(request.fullName().trim());
        admin.setEmail(request.email().trim());
        admin.setPhone(blankToNull(request.phone()));
        users.save(admin);

        LibrarySettings library = getOrCreateSettings();
        library.setLibraryName(request.libraryName().trim());
        library.setContactEmail(request.contactEmail().trim());
        library.setPhone(blankToNull(request.libraryPhone()));
        library.setAddress(blankToNull(request.address()));
        library.setWebsite(blankToNull(request.website()));
        library.setDescription(blankToNull(request.description()));
        library.setLogoData(blankToNull(request.logoData()));
        settings.save(library);
        return getProfile(authentication);
    }

    private User findAdmin(String username) {
        return users.findByUsername(username).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Administrador no encontrado."));
    }

    private LibrarySettings getOrCreateSettings() {
        return settings.findById(SETTINGS_ID).orElseGet(() -> {
            LibrarySettings defaults = new LibrarySettings();
            defaults.setId(SETTINGS_ID);
            defaults.setLibraryName("SmartLibrary");
            defaults.setContactEmail("biblioteca@smartlibrary.local");
            defaults.setPhone("");
            defaults.setAddress("");
            defaults.setWebsite("");
            defaults.setDescription("Biblioteca universitaria");
            return settings.save(defaults);
        });
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
