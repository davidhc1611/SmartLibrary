package com.smartlibrary.auth_service.Backend.controller;

import com.smartlibrary.auth_service.Backend.dto.LoginRequest;
import com.smartlibrary.auth_service.Backend.dto.LoginResponse;
import com.smartlibrary.auth_service.Backend.dto.RegisterRequest;
import com.smartlibrary.auth_service.Backend.service.AuthService;
import com.smartlibrary.auth_service.Backend.dto.OtpRequest;
import com.smartlibrary.auth_service.Backend.dto.LoginOtpRequest;
import com.smartlibrary.auth_service.Backend.dto.ResendOtpRequest;
import com.smartlibrary.auth_service.Backend.service.OtpService;
import com.smartlibrary.auth_service.Backend.repository.UserRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping({"/api/auth", "/auth"})
public class AuthController {


    @Autowired
    private AuthService authService;
    @Autowired private OtpService otpService;
    @Autowired private UserRepository userRepository;



    @PostMapping("/register")
    public String register(
            @Valid @RequestBody RegisterRequest request
    ){

        return authService.register(request);

    }

    @PostMapping("/resend-otp")
    public String resendOtp(@Valid @RequestBody ResendOtpRequest request) {
        return authService.resendRegistrationOtp(request.email());
    }



    @PostMapping("/login")
    public LoginResponse login(
            @Valid @RequestBody LoginRequest request
    ){

        return authService.login(request);

    }

    @PostMapping("/login/verify-otp")
    public LoginResponse verifyLoginOtp(@Valid @RequestBody LoginOtpRequest request) {
        return authService.verifyLoginOtp(request.username(), request.code());
    }

    @PostMapping("/verify-otp")
    public org.springframework.http.ResponseEntity<String> verifyOtp(@Valid @RequestBody OtpRequest request) {
        if (!otpService.verifyOtp(request.getEmail(), request.getCode()))
            return org.springframework.http.ResponseEntity.badRequest().body("Código inválido o vencido");
        return userRepository.findByEmail(request.getEmail()).map(user -> {
            user.setVerified(true); userRepository.save(user);
            return org.springframework.http.ResponseEntity.ok("Correo verificado");
        }).orElseGet(() -> org.springframework.http.ResponseEntity.badRequest().body("Usuario no encontrado"));
    }

}
