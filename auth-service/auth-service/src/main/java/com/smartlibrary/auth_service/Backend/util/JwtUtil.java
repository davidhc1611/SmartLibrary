package com.smartlibrary.auth_service.Backend.util;


import org.springframework.stereotype.Component;


@Component
public class JwtUtil {



    public boolean validateToken(
            String token
    ){


        return token != null
                && token.startsWith("TOKEN_");


    }



}