package com.smartlibrary.auth_service.Backend.controller;

import com.smartlibrary.auth_service.Backend.entity.LibrarySettings;
import com.smartlibrary.auth_service.Backend.repository.LibrarySettingsRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class PublicLibraryProfileController {
    private final LibrarySettingsRepository settings;

    public PublicLibraryProfileController(LibrarySettingsRepository settings) {
        this.settings = settings;
    }

    @GetMapping("/api/public/library-profile")
    public Map<String, String> getPublicProfile() {
        LibrarySettings library = settings.findById(1L).orElse(null);
        Map<String, String> result = new LinkedHashMap<>();
        result.put("libraryName", library == null ? "SmartLibrary" : library.getLibraryName());
        result.put("contactEmail", library == null ? "biblioteca@smartlibrary.local" : library.getContactEmail());
        result.put("libraryPhone", library == null || library.getPhone() == null ? "" : library.getPhone());
        result.put("address", library == null || library.getAddress() == null ? "" : library.getAddress());
        result.put("website", library == null || library.getWebsite() == null ? "" : library.getWebsite());
        result.put("description", library == null || library.getDescription() == null ? "" : library.getDescription());
        result.put("logoData", library == null || library.getLogoData() == null ? "" : library.getLogoData());
        return result;
    }
}
