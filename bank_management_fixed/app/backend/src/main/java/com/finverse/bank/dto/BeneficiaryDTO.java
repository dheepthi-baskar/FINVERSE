package com.finverse.bank.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public class BeneficiaryDTO {
    private Long id;
    private Long userId;

    @NotBlank(message = "Beneficiary name is required")
    private String name;

    @NotBlank(message = "Account number is required")
    private String accountNumber;

    @NotBlank(message = "Bank name is required")
    private String bankName;

    private LocalDateTime createdAt;

    // Constructors
    public BeneficiaryDTO() {}

    public BeneficiaryDTO(Long id, Long userId, String name, String accountNumber, String bankName, LocalDateTime createdAt) {
        this.id = id;
        this.userId = userId;
        this.name = name;
        this.accountNumber = accountNumber;
        this.bankName = bankName;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAccountNumber() { return accountNumber; }
    public void setAccountNumber(String accountNumber) { this.accountNumber = accountNumber; }

    public String getBankName() { return bankName; }
    public void setBankName(String bankName) { this.bankName = bankName; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
