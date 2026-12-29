package com.smartlibrary.auth_service.Backend.controller;

import com.smartlibrary.auth_service.Backend.dto.EmailChangeConfirmRequest;
import com.smartlibrary.auth_service.Backend.dto.EmailChangeRequest;
import com.smartlibrary.auth_service.Backend.dto.PasswordChangeRequest;
import com.smartlibrary.auth_service.Backend.dto.TwoFactorUpdateRequest;
import com.smartlibrary.auth_service.Backend.dto.UserProfileUpdateRequest;
import com.smartlibrary.auth_service.Backend.dto.UserResponse;
import com.smartlibrary.auth_service.Backend.entity.User;
import com.smartlibrary.auth_service.Backend.repository.UserRepository;
import com.smartlibrary.auth_service.Backend.service.EmailService;
import com.smartlibrary.auth_service.Backend.service.JwtService;
import com.smartlibrary.auth_service.Backend.service.OtpService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class ProfileController {
    private final UserRepository users;
    private final BCryptPasswordEncoder encoder;
    private final JwtService jwtService;
    private final OtpService otpService;
    private final EmailService emailService;

    public ProfileController(UserRepository users, BCryptPasswordEncoder encoder, JwtService jwtService,
                             OtpService otpService, EmailService emailService) {
        this.users = users;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.otpService = otpService;
        this.emailService = emailService;
    }

    @GetMapping("/api/user/me")
    @PreAuthorize("hasRole('USER')")
    public UserResponse me(Authentication auth) {
        return response(findUser(auth), null);
    }

    @PutMapping("/api/user/me")
    @PreAuthorize("hasRole('USER')")
    public UserResponse update(@Valid @RequestBody UserProfileUpdateRequest request, Authentication auth) {
        User user = findUser(auth);
        String avatar = request.avatarData();
        if (avatar != null && !avatar.isBlank() && !avatar.matches("^data:image/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La foto debe ser PNG, JPG o WebP.");
        }
        String nextUsername = request.username().trim();
        if (!user.getUsername().equalsIgnoreCase(nextUsername) && users.existsByUsername(nextUsername)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese nombre de usuario ya está ocupado.");
        }
        user.setFullName(request.fullName().trim());
        user.setUsername(nextUsername);
        user.setPhone(blankToNull(request.phone()));
        user.setAvatarData(blankToNull(avatar));
        user.setNotifyApprovals(request.notifyApprovals());
        user.setNotifyDueSoon(request.notifyDueSoon());
        user.setNotifyFines(request.notifyFines());
        User saved = users.save(user);
        return response(saved, jwtService.generateToken(saved.getUsername()));
    }

    @PostMapping("/api/user/me/email-change")
    @PreAuthorize("hasRole('USER')")
    public String requestEmailChange(@Valid @RequestBody EmailChangeRequest request, Authentication auth) {
        User user = findUser(auth);
        String email = request.email().trim().toLowerCase();
        if (user.getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Ese ya es tu correo actual.");
        }
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya está registrado.");
        }
        String code = otpService.generateOtp(email, "EMAIL_CHANGE");
        emailService.sendEmail(email, "Tu código para cambiar el correo de SmartLibrary es: " + code + ". Expira en 10 minutos.");
        user.setPendingEmail(email);
        users.save(user);
        return "Enviamos un código de confirmación al correo nuevo.";
    }

    @PostMapping("/api/user/me/email-change/verify")
    @PreAuthorize("hasRole('USER')")
    public UserResponse confirmEmailChange(@Valid @RequestBody EmailChangeConfirmRequest request, Authentication auth) {
        User user = findUser(auth);
        String email = request.email().trim().toLowerCase();
        if (user.getPendingEmail() == null || !user.getPendingEmail().equalsIgnoreCase(email)
                || !otpService.verifyOtp(email, request.code(), "EMAIL_CHANGE")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código inválido o vencido.");
        }
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese correo ya está registrado.");
        }
        user.setEmail(email);
        user.setVerified(true);
        user.setPendingEmail(null);
        return response(users.save(user), null);
    }

    @PostMapping("/api/user/me/two-factor/request")
    @PreAuthorize("hasRole('USER')")
    public String requestTwoFactorCode(Authentication auth) {
        User user = findUser(auth);
        String code = otpService.generateOtp(user.getEmail(), "TWO_FACTOR");
        emailService.sendEmail(user.getEmail(), "Tu código para activar la verificación en dos pasos es: " + code + ". Expira en 10 minutos.");
        return "Enviamos un código a tu correo para confirmar la activación.";
    }

    @PatchMapping("/api/user/me/two-factor")
    @PreAuthorize("hasRole('USER')")
    public UserResponse updateTwoFactor(@Valid @RequestBody TwoFactorUpdateRequest request, Authentication auth) {
        User user = findUser(auth);
        if (request.enabled()) {
            if (request.code() == null || !otpService.verifyOtp(user.getEmail(), request.code(), "TWO_FACTOR")) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Código inválido o vencido.");
            }
        } else if (request.currentPassword() == null || !encoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Confirma tu contraseña actual para desactivar OTP.");
        }
        user.setTwoFactorEnabled(request.enabled());
        return response(users.save(user), null);
    }

    @PatchMapping("/api/user/me/password")
    @PreAuthorize("hasRole('USER')")
    public String changePassword(@Valid @RequestBody PasswordChangeRequest request, Authentication auth) {
        User user = findUser(auth);
        if (!encoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña actual no es correcta.");
        }
        if (encoder.matches(request.newPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La nueva contraseña debe ser diferente.");
        }
        user.setPassword(encoder.encode(request.newPassword()));
        users.save(user);
        return "Contraseña actualizada correctamente.";
    }

    private User findUser(Authentication auth) {
        return users.findByUsername(auth.getName()).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuario no encontrado."));
    }

    private UserResponse response(User user, String token) {
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getFullName(), user.getRole(),
                user.getPhone(), user.getAvatarData(), user.isVerified(), user.getPendingEmail(), user.isTwoFactorEnabled(),
                user.isNotifyApprovals(), user.isNotifyDueSoon(), user.isNotifyFines(), token);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
