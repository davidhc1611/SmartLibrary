package com.smartlibrary.auth_service.Backend.entity;


import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;



@Entity
@Table(name = "users")
public class User {


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;



    @Column(nullable = false, unique = true)
    private String username;



    @Column(nullable = false)
    @JsonIgnore
    private String password;



    @Column(nullable = false, unique = true)
    private String email;



    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(length = 40)
    private String phone;

    @Column(name = "avatar_data", columnDefinition = "LONGTEXT")
    private String avatarData;

    @Column(name = "pending_email")
    private String pendingEmail;

    @Column(name = "two_factor_enabled", nullable = false)
    private boolean twoFactorEnabled;

    @Column(name = "notify_approvals", nullable = false)
    private boolean notifyApprovals = true;

    @Column(name = "notify_due_soon", nullable = false)
    private boolean notifyDueSoon = true;

    @Column(name = "notify_fines", nullable = false)
    private boolean notifyFines = true;



    @Column(nullable = false)
    private String role;

    @Column(nullable = false)
    private boolean verified = false;




    public User() {

    }





    public Long getId() {
        return id;
    }


    public void setId(Long id) {
        this.id = id;
    }




    public String getUsername() {
        return username;
    }


    public void setUsername(String username) {
        this.username = username;
    }




    public String getPassword() {
        return password;
    }


    public void setPassword(String password) {
        this.password = password;
    }




    public String getEmail() {
        return email;
    }


    public void setEmail(String email) {
        this.email = email;
    }




    public String getFullName() {
        return fullName;
    }


    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAvatarData() { return avatarData; }
    public void setAvatarData(String avatarData) { this.avatarData = avatarData; }
    public String getPendingEmail() { return pendingEmail; }
    public void setPendingEmail(String pendingEmail) { this.pendingEmail = pendingEmail; }
    public boolean isTwoFactorEnabled() { return twoFactorEnabled; }
    public void setTwoFactorEnabled(boolean twoFactorEnabled) { this.twoFactorEnabled = twoFactorEnabled; }
    public boolean isNotifyApprovals() { return notifyApprovals; }
    public void setNotifyApprovals(boolean notifyApprovals) { this.notifyApprovals = notifyApprovals; }
    public boolean isNotifyDueSoon() { return notifyDueSoon; }
    public void setNotifyDueSoon(boolean notifyDueSoon) { this.notifyDueSoon = notifyDueSoon; }
    public boolean isNotifyFines() { return notifyFines; }
    public void setNotifyFines(boolean notifyFines) { this.notifyFines = notifyFines; }




    public String getRole() {
        return role;
    }


    public void setRole(String role) {
        this.role = role;
    }

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }


}
