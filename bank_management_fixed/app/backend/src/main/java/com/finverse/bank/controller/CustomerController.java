package com.finverse.bank.controller;

import com.finverse.bank.dto.*;
import com.finverse.bank.exception.UnauthorizedException;
import com.finverse.bank.security.CustomUserDetails;
import com.finverse.bank.service.*;
import jakarta.validation.Valid;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/customer")
public class CustomerController {

    private final UserService userService;
    private final AccountService accountService;
    private final TransactionService transactionService;
    private final BeneficiaryService beneficiaryService;
    private final PdfService pdfService;

    public CustomerController(UserService userService, AccountService accountService,
                              TransactionService transactionService, BeneficiaryService beneficiaryService,
                              PdfService pdfService) {
        this.userService = userService;
        this.accountService = accountService;
        this.transactionService = transactionService;
        this.beneficiaryService = beneficiaryService;
        this.pdfService = pdfService;
    }

    // --- Profile Operations ---
    @GetMapping("/profile")
    public ResponseEntity<UserDTO> getProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {
        UserDTO userDTO = userService.getUserProfile(userDetails.getId());
        return ResponseEntity.ok(userDTO);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserDTO> updateProfile(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                 @Valid @RequestBody UserDTO dto) {
        UserDTO updated = userService.updateUserProfile(userDetails.getId(), dto);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/profile/password")
    public ResponseEntity<String> changePassword(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                 @Valid @RequestBody PasswordChangeRequest request) {
        userService.changePassword(userDetails.getId(), request);
        return ResponseEntity.ok("Password updated successfully");
    }

    // --- Account Operations ---
    @GetMapping("/accounts")
    public ResponseEntity<List<AccountDTO>> getMyAccounts(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<AccountDTO> accounts = accountService.getAccountsByUserId(userDetails.getId());
        return ResponseEntity.ok(accounts);
    }

    @PostMapping("/accounts/create")
    public ResponseEntity<AccountDTO> createNewAccount(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                       @RequestParam String accountType) {
        AccountDTO account = accountService.createAccount(userDetails.getId(), accountType);
        return ResponseEntity.ok(account);
    }

    // --- Transaction Operations ---
    @GetMapping("/transactions")
    public ResponseEntity<List<TransactionDTO>> getMyTransactions(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<TransactionDTO> transactions = transactionService.getTransactionsByUserId(userDetails.getId());
        return ResponseEntity.ok(transactions);
    }

    @PostMapping("/transactions/deposit")
    public ResponseEntity<TransactionDTO> deposit(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                  @Valid @RequestBody DepositWithdrawRequest request) {
        validateAccountOwnership(userDetails.getId(), request.getAccountId());
        TransactionDTO tx = transactionService.deposit(request.getAccountId(), request.getAmount(), request.getDescription());
        return ResponseEntity.ok(tx);
    }

    @PostMapping("/transactions/withdraw")
    public ResponseEntity<TransactionDTO> withdraw(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                   @Valid @RequestBody DepositWithdrawRequest request) {
        validateAccountOwnership(userDetails.getId(), request.getAccountId());
        TransactionDTO tx = transactionService.withdraw(request.getAccountId(), request.getAmount(), request.getDescription());
        return ResponseEntity.ok(tx);
    }

    @PostMapping("/transactions/transfer")
    public ResponseEntity<TransactionDTO> transfer(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                   @Valid @RequestBody TransferRequest request) {
        validateAccountOwnership(userDetails.getId(), request.getSourceAccountId());
        TransactionDTO tx = transactionService.transfer(
                request.getSourceAccountId(),
                request.getTargetAccountNumber(),
                request.getAmount(),
                request.getDescription()
        );
        return ResponseEntity.ok(tx);
    }

    // --- Beneficiary Operations ---
    @GetMapping("/beneficiaries")
    public ResponseEntity<List<BeneficiaryDTO>> getMyBeneficiaries(@AuthenticationPrincipal CustomUserDetails userDetails) {
        List<BeneficiaryDTO> beneficiaries = beneficiaryService.getBeneficiariesByUserId(userDetails.getId());
        return ResponseEntity.ok(beneficiaries);
    }

    @PostMapping("/beneficiaries/add")
    public ResponseEntity<BeneficiaryDTO> addBeneficiary(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                         @Valid @RequestBody BeneficiaryDTO dto) {
        BeneficiaryDTO added = beneficiaryService.addBeneficiary(userDetails.getId(), dto);
        return ResponseEntity.ok(added);
    }

    @DeleteMapping("/beneficiaries/{id}")
    public ResponseEntity<String> deleteBeneficiary(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                    @PathVariable Long id) {
        beneficiaryService.deleteBeneficiary(userDetails.getId(), id);
        return ResponseEntity.ok("Beneficiary removed successfully");
    }

    // --- PDF Statement Download ---
    @GetMapping("/statements/{accountId}")
    public ResponseEntity<InputStreamResource> downloadStatement(@AuthenticationPrincipal CustomUserDetails userDetails,
                                                                 @PathVariable Long accountId) {
        validateAccountOwnership(userDetails.getId(), accountId);
        
        List<AccountDTO> myAccounts = accountService.getAccountsByUserId(userDetails.getId());
        AccountDTO account = myAccounts.stream()
                .filter(acc -> acc.getId().equals(accountId))
                .findFirst()
                .orElseThrow(() -> new UnauthorizedException("Unauthorized access to account details"));

        List<TransactionDTO> transactions = transactionService.getTransactionsByAccountId(accountId);
        ByteArrayInputStream bis = pdfService.generateStatementPdf(account, transactions);

        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=statement_" + account.getAccountNumber() + ".pdf");

        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_PDF)
                .body(new InputStreamResource(bis));
    }

    // Helper method to verify customer owns the account before transactions
    private void validateAccountOwnership(Long userId, Long accountId) {
        List<AccountDTO> myAccounts = accountService.getAccountsByUserId(userId);
        boolean ownsAccount = myAccounts.stream().anyMatch(acc -> acc.getId().equals(accountId));
        if (!ownsAccount) {
            throw new UnauthorizedException("Unauthorized account operation");
        }
    }
}
