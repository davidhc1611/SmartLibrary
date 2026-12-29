package com.smartlibrary.auth_service.Backend.repository;

import com.smartlibrary.auth_service.Backend.entity.LibrarySettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LibrarySettingsRepository extends JpaRepository<LibrarySettings, Long> {
}
