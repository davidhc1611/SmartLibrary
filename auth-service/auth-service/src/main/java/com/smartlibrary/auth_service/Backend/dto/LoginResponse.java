package com.smartlibrary.auth_service.Backend.dto;


public class LoginResponse {


    private String token;

    private String username;

    private String role;

    private String message;
    private boolean otpRequired;



    // Constructor
    public LoginResponse(
            String token,
            String username,
            String role,
            String message
    ) {

        this.token = token;
        this.username = username;
        this.role = role;
        this.message = message;
        this.otpRequired = false;

    }

    public LoginResponse(String token, String username, String role, String message, boolean otpRequired) {
        this(token, username, role, message);
        this.otpRequired = otpRequired;
    }



    public String getToken() {
        return token;
    }


    public void setToken(String token) {
        this.token = token;
    }



    public String getUsername() {
        return username;
    }


    public void setUsername(String username) {
        this.username = username;
    }



    public String getRole() {
        return role;
    }


    public void setRole(String role) {
        this.role = role;
    }



    public String getMessage() {
        return message;
    }


    public void setMessage(String message) {
        this.message = message;
    }

    public boolean isOtpRequired() { return otpRequired; }
    public void setOtpRequired(boolean otpRequired) { this.otpRequired = otpRequired; }


}
