package com.smartlibrary.auth_service.Backend.config;


import com.smartlibrary.auth_service.Backend.security.JwtFilter;


import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;


import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.beans.factory.annotation.Value;


import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;



@Configuration
@EnableMethodSecurity
public class SecurityConfig {



    private final JwtFilter jwtFilter;



    public SecurityConfig(JwtFilter jwtFilter){

        this.jwtFilter = jwtFilter;

    }





    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http
    ) throws Exception {



        http

                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                // Desactivar CSRF para API REST
                .csrf(
                        csrf -> csrf.disable()
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .httpBasic(basic -> basic.disable())
                .formLogin(form -> form.disable())



                .authorizeHttpRequests(auth -> auth


                        // ==========================
                        // RUTAS PUBLICAS
                        // ==========================

                        .requestMatchers(

                                "/api/auth/register",
                                "/api/auth/login",
                                "/api/auth/verify-otp",
                                "/api/auth/resend-otp",
                                "/api/auth/login/verify-otp",
                                "/api/public/metrics",
                                "/api/public/library-profile",
                                "/books/**", "/api/books/**",
                                "/auth/register",
                                "/auth/login",

                                // Swagger
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**",


                                "/actuator/health"

                        )
                        .permitAll()



                        // Las demás requieren JWT
                        .anyRequest()
                        .authenticated()

                )



                .addFilterBefore(

                        jwtFilter,

                        UsernamePasswordAuthenticationFilter.class

                );



        return http.build();

    }





    @Bean
    public BCryptPasswordEncoder passwordEncoder(){

        return new BCryptPasswordEncoder();

    }



    @Value("${app.frontend-url:http://localhost:5173}") private String frontendUrl;
    // CORS restringido a la URL configurada del frontend.
    @Bean
    public CorsConfigurationSource corsConfigurationSource(){

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOrigins(List.of(frontendUrl));
        configuration.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

}
