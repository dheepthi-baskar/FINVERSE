package com.finverse.bank.controller;

import com.finverse.bank.dto.AccountDTO;
import com.finverse.bank.dto.TransactionDTO;
import com.finverse.bank.dto.UserDTO;
import com.finverse.bank.entity.User;
import com.finverse.bank.repository.UserRepository;
import com.finverse.bank.service.AccountService;
import com.finverse.bank.service.TransactionService;
import com.finverse.bank.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final AccountService accountService;
    private final TransactionService transactionService;
    private final UserRepository userRepository;

    public AdminController(UserService userService, AccountService accountService,
                           TransactionService transactionService, UserRepository userRepository) {
        this.userService = userService;
        this.accountService = accountService;
        this.transactionService = transactionService;
        this.userRepository = userRepository;
    }

    // --- Customer Management ---
    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers(@RequestParam(required = false) String search) {
        List<User> users;
        if (search != null && !search.trim().isEmpty()) {
            users = userRepository.findByFullNameContainingIgnoreCaseOrEmailContainingIgnoreCase(search, search);
        } else {
            users = userRepository.findAll();
        }
        
        List<UserDTO> dtos = users.stream()
                .map(userService::convertToDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @PutMapping("/users/{userId}/status")
    public ResponseEntity<UserDTO> setUserStatus(@PathVariable Long userId, @RequestParam String status) {
        UserDTO updated = userService.setUserStatus(userId, status);
        return ResponseEntity.ok(updated);
    }

    // --- Account Management ---
    @GetMapping("/accounts")
    public ResponseEntity<List<AccountDTO>> getAllAccounts() {
        List<AccountDTO> accounts = accountService.getAllAccounts();
        return ResponseEntity.ok(accounts);
    }

    @PutMapping("/accounts/{accountId}/status")
    public ResponseEntity<AccountDTO> setAccountStatus(@PathVariable Long accountId, @RequestParam String status) {
        AccountDTO updated = accountService.setAccountStatus(accountId, status);
        return ResponseEntity.ok(updated);
    }

    // --- Transaction Management ---
    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionDTO>> getAllTransactions() {
        List<TransactionDTO> transactions = transactionService.getAllTransactions();
        return ResponseEntity.ok(transactions);
    }
}
