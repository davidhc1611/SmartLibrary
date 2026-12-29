package com.smartlibrary.auth_service.Backend.dto;


public class UserResponse {


    private Long id;

    private String username;

    private String email;

    private String fullName;

    private String role;
    private String phone;
    private String avatarData;
    private boolean verified;
    private String pendingEmail;
    private boolean twoFactorEnabled;
    private boolean notifyApprovals;
    private boolean notifyDueSoon;
    private boolean notifyFines;
    private String token;



    public UserResponse(
            Long id,
            String username,
            String email,
            String fullName,
            String role,
            String phone,
            String avatarData,
            boolean verified,
            String pendingEmail,
            boolean twoFactorEnabled,
            boolean notifyApprovals,
            boolean notifyDueSoon,
            boolean notifyFines,
            String token
    ){

        this.id = id;
        this.username = username;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.phone = phone;
        this.avatarData = avatarData;
        this.verified = verified;
        this.pendingEmail = pendingEmail;
        this.twoFactorEnabled = twoFactorEnabled;
        this.notifyApprovals = notifyApprovals;
        this.notifyDueSoon = notifyDueSoon;
        this.notifyFines = notifyFines;
        this.token = token;

    }



    public Long getId(){

        return id;

    }


    public String getUsername(){

        return username;

    }


    public String getEmail(){

        return email;

    }


    public String getFullName(){

        return fullName;

    }


    public String getRole(){

        return role;

    }

    public String getPhone() { return phone; }
    public String getAvatarData() { return avatarData; }
    public boolean isVerified() { return verified; }
    public String getPendingEmail() { return pendingEmail; }
    public boolean isTwoFactorEnabled() { return twoFactorEnabled; }
    public boolean isNotifyApprovals() { return notifyApprovals; }
    public boolean isNotifyDueSoon() { return notifyDueSoon; }
    public boolean isNotifyFines() { return notifyFines; }
    public String getToken() { return token; }

}
