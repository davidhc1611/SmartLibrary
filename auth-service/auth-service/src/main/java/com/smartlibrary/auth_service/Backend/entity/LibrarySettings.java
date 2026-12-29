package com.smartlibrary.auth_service.Backend.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "library_settings")
public class LibrarySettings {
    @Id
    private Long id;

    @Column(name = "library_name", nullable = false, length = 200)
    private String libraryName;

    @Column(name = "contact_email", nullable = false)
    private String contactEmail;

    @Column(length = 40)
    private String phone;

    @Column(length = 500)
    private String address;

    @Column(length = 255)
    private String website;

    @Column(length = 1000)
    private String description;

    @Column(name = "logo_data", columnDefinition = "MEDIUMTEXT")
    private String logoData;

    public LibrarySettings() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getLibraryName() { return libraryName; }
    public void setLibraryName(String libraryName) { this.libraryName = libraryName; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getWebsite() { return website; }
    public void setWebsite(String website) { this.website = website; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLogoData() { return logoData; }
    public void setLogoData(String logoData) { this.logoData = logoData; }
}
