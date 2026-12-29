package com.smartlibrary.auth_service.Backend.dto;

import jakarta.validation.constraints.Size;

public class LoanRejectRequest {
    @Size(max = 255)
    private String reason;
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
