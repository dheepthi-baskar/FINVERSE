package com.finverse.bank.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class TransactionDTO {
    private Long id;
    private Long sourceAccountId;
    private String sourceAccountNumber;
    private String sourceAccountOwner;
    private Long targetAccountId;
    private String targetAccountNumber;
    private String targetAccountOwner;
    private String transactionType; // 'DEPOSIT', 'WITHDRAWAL', 'TRANSFER'
    private BigDecimal amount;
    private String description;
    private LocalDateTime createdAt;

    // Constructors
    public TransactionDTO() {}

    public TransactionDTO(Long id, Long sourceAccountId, String sourceAccountNumber, String sourceAccountOwner,
                          Long targetAccountId, String targetAccountNumber, String targetAccountOwner,
                          String transactionType, BigDecimal amount, String description, LocalDateTime createdAt) {
        this.id = id;
        this.sourceAccountId = sourceAccountId;
        this.sourceAccountNumber = sourceAccountNumber;
        this.sourceAccountOwner = sourceAccountOwner;
        this.targetAccountId = targetAccountId;
        this.targetAccountNumber = targetAccountNumber;
        this.targetAccountOwner = targetAccountOwner;
        this.transactionType = transactionType;
        this.amount = amount;
        this.description = description;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getSourceAccountId() { return sourceAccountId; }
    public void setSourceAccountId(Long sourceAccountId) { this.sourceAccountId = sourceAccountId; }

    public String getSourceAccountNumber() { return sourceAccountNumber; }
    public void setSourceAccountNumber(String sourceAccountNumber) { this.sourceAccountNumber = sourceAccountNumber; }

    public String getSourceAccountOwner() { return sourceAccountOwner; }
    public void setSourceAccountOwner(String sourceAccountOwner) { this.sourceAccountOwner = sourceAccountOwner; }

    public Long getTargetAccountId() { return targetAccountId; }
    public void setTargetAccountId(Long targetAccountId) { this.targetAccountId = targetAccountId; }

    public String getTargetAccountNumber() { return targetAccountNumber; }
    public void setTargetAccountNumber(String targetAccountNumber) { this.targetAccountNumber = targetAccountNumber; }

    public String getTargetAccountOwner() { return targetAccountOwner; }
    public void setTargetAccountOwner(String targetAccountOwner) { this.targetAccountOwner = targetAccountOwner; }

    public String getTransactionType() { return transactionType; }
    public void setTransactionType(String transactionType) { this.transactionType = transactionType; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
