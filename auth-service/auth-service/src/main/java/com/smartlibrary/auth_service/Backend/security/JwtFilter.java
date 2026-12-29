package com.smartlibrary.auth_service.Backend.security;


import com.smartlibrary.auth_service.Backend.service.JwtService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

import org.springframework.security.core.context.SecurityContextHolder;

import org.springframework.stereotype.Component;

import org.springframework.web.filter.OncePerRequestFilter;
import com.smartlibrary.auth_service.Backend.repository.UserRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import java.util.List;


import java.io.IOException;



@Component
public class JwtFilter extends OncePerRequestFilter {


    @Autowired
    private JwtService jwtService;
    @Autowired private UserRepository userRepository;



    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {



        String header =
                request.getHeader("Authorization");



        if(header != null && header.startsWith("Bearer ")) {


            String token =
                    header.substring(7);



            if(jwtService.validateToken(token)){


                String username =
                        jwtService.extractUsername(token);



                var authorities = userRepository.findByUsername(username)
                        .map(user -> List.of(new SimpleGrantedAuthority("ROLE_" + user.getRole())))
                        .orElse(List.of());
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                username,
                                null,
                                authorities
                        );



                SecurityContextHolder
                        .getContext()
                        .setAuthentication(authentication);


            }


        }



        filterChain.doFilter(
                request,
                response
        );


    }

}
