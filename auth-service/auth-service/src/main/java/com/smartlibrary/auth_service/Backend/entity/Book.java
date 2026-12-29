package com.smartlibrary.auth_service.Backend.entity;


import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;


@Document(collection = "books")
public class Book {


    @Id
    private String id;


    @NotBlank
    private String title;

    @NotBlank
    private String author;

    private String category;
    private String isbn, publisher, description, shelfLocation, coverUrl;
    private Integer year;
    @Min(1)
    private int totalCopies = 1;
    @Min(0)
    private int availableCopies = 1;
    private boolean active = true;



    public Book() {

    }



    public Book(
            String title,
            String author,
            String category,
            boolean available
    ) {

        this.title = title;
        this.author = author;
        this.category = category;
        this.availableCopies = available ? 1 : 0;

    }



    public String getId() {
        return id;
    }


    public void setId(String id) {
        this.id = id;
    }



    public String getTitle() {
        return title;
    }


    public void setTitle(String title) {
        this.title = title;
    }



    public String getAuthor() {
        return author;
    }


    public void setAuthor(String author) {
        this.author = author;
    }



    public String getCategory() {
        return category;
    }


    public void setCategory(String category) {
        this.category = category;
    }



    public boolean isAvailable() { return active && availableCopies > 0; }
    public void setAvailable(boolean available) { this.availableCopies = available ? Math.max(1, totalCopies) : 0; }
    public String getIsbn() { return isbn; } public void setIsbn(String v) { isbn=v; }
    public String getPublisher() { return publisher; } public void setPublisher(String v) { publisher=v; }
    public Integer getYear() { return year; } public void setYear(Integer v) { year=v; }
    public String getDescription() { return description; } public void setDescription(String v) { description=v; }
    public String getShelfLocation() { return shelfLocation; } public void setShelfLocation(String v) { shelfLocation=v; }
    public int getTotalCopies() { return totalCopies; } public void setTotalCopies(int v) { totalCopies=v; }
    public int getAvailableCopies() { return availableCopies; } public void setAvailableCopies(int v) { availableCopies=v; }
    public String getCoverUrl() { return coverUrl; } public void setCoverUrl(String v) { coverUrl=v; }
    public boolean isActive() { return active; } public void setActive(boolean v) { active=v; }

}
