package com.finverse.bank.service;

import com.finverse.bank.dto.TransactionDTO;
import com.finverse.bank.entity.Account;
import com.finverse.bank.entity.Transaction;
import com.finverse.bank.exception.InsufficientFundsException;
import com.finverse.bank.exception.InvalidTransactionException;
import com.finverse.bank.exception.ResourceNotFoundException;
import com.finverse.bank.repository.AccountRepository;
import com.finverse.bank.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;

    public TransactionService(TransactionRepository transactionRepository, AccountRepository accountRepository) {
        this.transactionRepository = transactionRepository;
        this.accountRepository = accountRepository;
    }

    @Transactional
    public TransactionDTO deposit(Long accountId, BigDecimal amount, String description) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
            throw new InvalidTransactionException("Account is inactive");
        }

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Deposit amount must be greater than zero");
        }

        account.setBalance(account.getBalance().add(amount));
        accountRepository.save(account);

        Transaction transaction = new Transaction(
                null,
                account,
                "DEPOSIT",
                amount,
                description != null ? description : "Deposit to account"
        );
        Transaction saved = transactionRepository.save(transaction);

        return convertToDTO(saved);
    }

    @Transactional
    public TransactionDTO withdraw(Long accountId, BigDecimal amount, String description) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        if (!"ACTIVE".equalsIgnoreCase(account.getStatus())) {
            throw new InvalidTransactionException("Account is inactive");
        }

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Withdrawal amount must be greater than zero");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientFundsException("Insufficient funds. Available balance: $" + account.getBalance());
        }

        account.setBalance(account.getBalance().subtract(amount));
        accountRepository.save(account);

        Transaction transaction = new Transaction(
                account,
                null,
                "WITHDRAWAL",
                amount,
                description != null ? description : "Withdrawal from account"
        );
        Transaction saved = transactionRepository.save(transaction);

        return convertToDTO(saved);
    }

    @Transactional
    public TransactionDTO transfer(Long sourceAccountId, String targetAccountNumber, BigDecimal amount, String description) {
        Account sourceAccount = accountRepository.findById(sourceAccountId)
                .orElseThrow(() -> new ResourceNotFoundException("Source account not found"));

        if (!"ACTIVE".equalsIgnoreCase(sourceAccount.getStatus())) {
            throw new InvalidTransactionException("Source account is inactive");
        }

        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransactionException("Transfer amount must be greater than zero");
        }

        if (sourceAccount.getBalance().compareTo(amount) < 0) {
            throw new InsufficientFundsException("Insufficient funds. Available balance: $" + sourceAccount.getBalance());
        }

        Account targetAccount = accountRepository.findByAccountNumber(targetAccountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Recipient account not found: " + targetAccountNumber));

        if (!"ACTIVE".equalsIgnoreCase(targetAccount.getStatus())) {
            throw new InvalidTransactionException("Recipient account is inactive");
        }

        if (sourceAccount.getId().equals(targetAccount.getId())) {
            throw new InvalidTransactionException("Cannot transfer to the same account");
        }

        // Deduct from source, add to target
        sourceAccount.setBalance(sourceAccount.getBalance().subtract(amount));
        targetAccount.setBalance(targetAccount.getBalance().add(amount));

        accountRepository.save(sourceAccount);
        accountRepository.save(targetAccount);

        Transaction transaction = new Transaction(
                sourceAccount,
                targetAccount,
                "TRANSFER",
                amount,
                description != null ? description : "Transfer to " + targetAccount.getUser().getFullName()
        );
        Transaction saved = transactionRepository.save(transaction);

        return convertToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<TransactionDTO> getTransactionsByAccountId(Long accountId) {
        return transactionRepository.findByAccountIdOrderByCreatedAtDesc(accountId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TransactionDTO> getTransactionsByUserId(Long userId) {
        return transactionRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TransactionDTO> getAllTransactions() {
        return transactionRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public TransactionDTO convertToDTO(Transaction transaction) {
        Long sourceId = transaction.getSourceAccount() != null ? transaction.getSourceAccount().getId() : null;
        String sourceNum = transaction.getSourceAccount() != null ? transaction.getSourceAccount().getAccountNumber() : "N/A";
        String sourceOwner = transaction.getSourceAccount() != null ? transaction.getSourceAccount().getUser().getFullName() : "N/A";

        Long targetId = transaction.getTargetAccount() != null ? transaction.getTargetAccount().getId() : null;
        String targetNum = transaction.getTargetAccount() != null ? transaction.getTargetAccount().getAccountNumber() : "N/A";
        String targetOwner = transaction.getTargetAccount() != null ? transaction.getTargetAccount().getUser().getFullName() : "N/A";

        return new TransactionDTO(
                transaction.getId(),
                sourceId,
                sourceNum,
                sourceOwner,
                targetId,
                targetNum,
                targetOwner,
                transaction.getTransactionType(),
                transaction.getAmount(),
                transaction.getDescription(),
                transaction.getCreatedAt()
        );
    }
}
