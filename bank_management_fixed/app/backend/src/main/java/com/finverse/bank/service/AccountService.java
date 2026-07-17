package com.finverse.bank.service;

import com.finverse.bank.dto.AccountDTO;
import com.finverse.bank.entity.Account;
import com.finverse.bank.entity.User;
import com.finverse.bank.exception.InvalidTransactionException;
import com.finverse.bank.exception.ResourceNotFoundException;
import com.finverse.bank.repository.AccountRepository;
import com.finverse.bank.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final SecureRandom random = new SecureRandom();

    public AccountService(AccountRepository accountRepository, UserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public AccountDTO createAccount(Long userId, String accountType) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!"ROLE_CUSTOMER".equalsIgnoreCase(user.getRole())) {
            throw new InvalidTransactionException("Only customers can hold bank accounts");
        }

        String accType = accountType.toUpperCase();
        if (!"SAVINGS".equals(accType) && !"CHECKING".equals(accType)) {
            throw new InvalidTransactionException("Invalid account type. Must be SAVINGS or CHECKING");
        }

        String accNumber = generateAccountNumber();
        Account account = new Account(user, accNumber, accType, BigDecimal.ZERO, "ACTIVE");
        Account savedAccount = accountRepository.save(account);

        return convertToDTO(savedAccount);
    }

    @Transactional(readOnly = true)
    public List<AccountDTO> getAccountsByUserId(Long userId) {
        return accountRepository.findByUserId(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AccountDTO getAccountByNumber(String accountNumber) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found with number: " + accountNumber));
        return convertToDTO(account);
    }

    @Transactional(readOnly = true)
    public List<AccountDTO> getAllAccounts() {
        return accountRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public AccountDTO setAccountStatus(Long accountId, String status) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        String formattedStatus = status.toUpperCase();
        if (!"ACTIVE".equals(formattedStatus) && !"INACTIVE".equals(formattedStatus)) {
            throw new InvalidTransactionException("Status must be ACTIVE or INACTIVE");
        }

        account.setStatus(formattedStatus);
        Account updated = accountRepository.save(account);
        return convertToDTO(updated);
    }

    private String generateAccountNumber() {
        String num;
        do {
            int randomNum = 10000000 + random.nextInt(90000000);
            num = "FV-" + randomNum;
        } while (accountRepository.existsByAccountNumber(num));
        return num;
    }

    public AccountDTO convertToDTO(Account account) {
        return new AccountDTO(
                account.getId(),
                account.getUser().getId(),
                account.getUser().getUsername(),
                account.getUser().getFullName(),
                account.getAccountNumber(),
                account.getAccountType(),
                account.getBalance(),
                account.getStatus(),
                account.getCreatedAt()
        );
    }
}
