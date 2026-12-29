package com.smartlibrary.auth_service.Backend.entity;


import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Table;
import jakarta.persistence.Column;
import jakarta.persistence.*;
import java.time.LocalDateTime;


@Entity
@Table(name = "otp_codes")
public class OtpCode {


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    @Column(nullable = false)
    private String email;


    @Column(nullable = false)
    private String code;

    @Column(nullable = false, length = 40)
    private String purpose = "REGISTRATION";


    @Column(nullable = false)
    private boolean verified;

    @Column(nullable = false)
    private LocalDateTime expiresAt;



    public OtpCode() {

    }



    public Long getId() {
        return id;
    }



    public void setId(Long id) {
        this.id = id;
    }



    public String getEmail() {
        return email;
    }



    public void setEmail(String email) {
        this.email = email;
    }



    public String getCode() {
        return code;
    }



    public void setCode(String code) {
        this.code = code;
    }

    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }



    public boolean isVerified() {
        return verified;
    }



    public void setVerified(boolean verified) {
        this.verified = verified;
    }

    public LocalDateTime getExpiresAt() { return expiresAt; }
    public void setExpiresAt(LocalDateTime expiresAt) { this.expiresAt = expiresAt; }


}
