package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.NotBlank;

public class LoanCreateRequest {
    @NotBlank
    private String bookId;
    public String getBookId() { return bookId; }
    public void setBookId(String bookId) { this.bookId = bookId; }
}
