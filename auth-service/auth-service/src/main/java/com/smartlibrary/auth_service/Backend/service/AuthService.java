package com.smartlibrary.auth_service.Backend.service;


import com.smartlibrary.auth_service.Backend.dto.LoginRequest;
import com.smartlibrary.auth_service.Backend.dto.LoginResponse;
import com.smartlibrary.auth_service.Backend.dto.RegisterRequest;
import com.smartlibrary.auth_service.Backend.entity.User;
import com.smartlibrary.auth_service.Backend.repository.UserRepository;
import com.smartlibrary.auth_service.Backend.service.OtpService;
import com.smartlibrary.auth_service.Backend.service.EmailService;


import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;


@Service
public class AuthService {


    private final UserRepository userRepository;

    private final JwtService jwtService;

    private final BCryptPasswordEncoder encoder;
    private final OtpService otpService;
    private final EmailService emailService;



    public AuthService(
            UserRepository userRepository,
            JwtService jwtService,
            BCryptPasswordEncoder encoder, OtpService otpService, EmailService emailService
    ){

        this.userRepository = userRepository;

        this.jwtService = jwtService;

        this.encoder = encoder;
        this.otpService = otpService;
        this.emailService = emailService;

    }





    // ============================
    // REGISTRO
    // ============================

    public String register(RegisterRequest request){


        if(userRepository
                .findByEmail(request.getEmail())
                .isPresent()){


            return "El correo ya existe";

        }




        if(userRepository
                .findByUsername(request.getUsername())
                .isPresent()){


            return "El usuario ya existe";

        }





        User user = new User();


        user.setFullName(
                request.getFullName()
        );


        user.setUsername(
                request.getUsername()
        );


        user.setEmail(
                request.getEmail()
        );


        user.setPassword(
                encoder.encode(
                        request.getPassword()
                )
        );





        user.setRole("USER");
        user.setVerified(false);





        userRepository.save(user);
        String code = otpService.generateOtp(user.getEmail());
        try {
            emailService.sendEmail(user.getEmail(), "Tu código de verificación es: " + code + ". Expira en 10 minutos.");
        } catch (MailException exception) {
            return "Cuenta creada, pero no pudimos enviar el código. Revisa la configuración SMTP y pulsa Reenviar código.";
        }



        return "Usuario registrado correctamente";

    }

    public String resendRegistrationOtp(String email) {
        User user = userRepository.findByEmail(email.trim()).orElse(null);
        if (user == null || user.isVerified()) {
            return "Si la cuenta existe y aún no está verificada, enviaremos un nuevo código.";
        }
        String code = otpService.generateOtp(user.getEmail(), "REGISTRATION");
        emailService.sendEmail(user.getEmail(), "Tu nuevo código de verificación es: " + code + ". Expira en 10 minutos.");
        return "Enviamos un nuevo código. Revisa tu correo.";
    }






    // ============================
    // LOGIN
    // ============================

    public LoginResponse login(
            LoginRequest request
    ){



        User user =
                userRepository
                        .findByUsername(
                                request.getUsername()
                        )
                        .or(() -> userRepository.findByEmail(request.getUsername()))
                        .orElse(null);





        if(user == null){


            return new LoginResponse(

                    null,
                    null,
                    null,
                    "Usuario no encontrado"

            );

        }

        if (!user.isVerified()) {
            return new LoginResponse(null, null, null, "Debes verificar tu correo antes de iniciar sesión");
        }






        if(!encoder.matches(

                request.getPassword(),

                user.getPassword()

        )){


            return new LoginResponse(

                    null,
                    null,
                    null,
                    "Contraseña incorrecta"

            );


        }

        if ("USER".equals(user.getRole()) && user.isTwoFactorEnabled()) {
            String code = otpService.generateOtp(user.getEmail(), "LOGIN");
            emailService.sendEmail(user.getEmail(), "Código para iniciar sesión SmartLibrary", "Tu código para iniciar sesión es: " + code + ". Expira en 10 minutos.");
            return new LoginResponse(null, user.getUsername(), null, "Ingresa el código enviado a tu correo.", true);
        }






        String token =
                jwtService.generateToken(
                        user.getUsername()
                );






        return new LoginResponse(

                token,

                user.getUsername(),

                user.getRole(),

                "Inicio de sesión correcto"

        );


    }

    public LoginResponse verifyLoginOtp(String identifier, String code) {
        User user = userRepository.findByUsername(identifier).or(() -> userRepository.findByEmail(identifier)).orElse(null);
        if (user == null || !user.isVerified() || !user.isTwoFactorEnabled() || !otpService.verifyOtp(user.getEmail(), code, "LOGIN")) {
            return new LoginResponse(null, null, null, "Código inválido o vencido.");
        }
        return new LoginResponse(jwtService.generateToken(user.getUsername()), user.getUsername(), user.getRole(), "Inicio de sesión correcto.");
    }


}
