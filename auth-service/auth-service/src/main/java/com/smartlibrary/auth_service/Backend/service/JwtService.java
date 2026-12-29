package com.smartlibrary.auth_service.Backend.service;


import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;


import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;



@Service
public class JwtService {


    @Value("${app.jwt-secret}") private String secretKey;


    private final long EXPIRATION_TIME =
            1000 * 60 * 60; // 1 hora



    private Key getKey(){

        return Keys.hmacShaKeyFor(
                secretKey.getBytes(StandardCharsets.UTF_8)
        );

    }




    public String generateToken(String username){


        return Jwts.builder()

                .subject(username)

                .issuedAt(new Date())

                .expiration(
                        new Date(
                                System.currentTimeMillis()
                                        + EXPIRATION_TIME
                        )
                )

                .signWith(getKey())

                .compact();

    }




    public String extractUsername(String token){


        return Jwts.parser()

                .verifyWith(
                        (javax.crypto.SecretKey)getKey()
                )

                .build()

                .parseSignedClaims(token)

                .getPayload()

                .getSubject();


    }




    public boolean validateToken(String token){


        try{


            Jwts.parser()

                    .verifyWith(
                            (javax.crypto.SecretKey)getKey()
                    )

                    .build()

                    .parseSignedClaims(token);


            return true;


        }catch(Exception e){


            return false;


        }


    }



}
