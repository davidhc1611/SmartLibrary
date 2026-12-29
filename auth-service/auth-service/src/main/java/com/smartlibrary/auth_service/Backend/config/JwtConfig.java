package com.smartlibrary.auth_service.Backend.config;


import org.springframework.context.annotation.Configuration;


@Configuration
public class JwtConfig {


    private final String secretKey =
            "SMARTLIBRARY_SECRET_KEY_2026";


    public String getSecretKey(){

        return secretKey;

    }


}