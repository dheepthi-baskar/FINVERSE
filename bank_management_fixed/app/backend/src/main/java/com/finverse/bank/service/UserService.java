package com.finverse.bank.service;

import com.finverse.bank.dto.PasswordChangeRequest;
import com.finverse.bank.dto.RegisterRequest;
import com.finverse.bank.dto.UserDTO;
import com.finverse.bank.entity.Account;
import com.finverse.bank.entity.Admin;
import com.finverse.bank.entity.User;
import com.finverse.bank.exception.InvalidTransactionException;
import com.finverse.bank.exception.ResourceNotFoundException;
import com.finverse.bank.repository.AccountRepository;
import com.finverse.bank.repository.AdminRepository;
import com.finverse.bank.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final AdminRepository adminRepository;
    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom random = new SecureRandom();

    public UserService(UserRepository userRepository, AdminRepository adminRepository,
                       AccountRepository accountRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.adminRepository = adminRepository;
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserDTO registerUser(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new InvalidTransactionException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new InvalidTransactionException("Email already exists");
        }

        String role = request.getRole() != null ? request.getRole() : "ROLE_CUSTOMER";

        User user = new User(
                request.getUsername(),
                passwordEncoder.encode(request.getPassword()),
                request.getEmail(),
                request.getFullName(),
                request.getPhone(),
                role,
                "ACTIVE"
        );

        User savedUser = userRepository.save(user);

        // If admin, create admin record
        if ("ROLE_ADMIN".equalsIgnoreCase(role)) {
            Admin admin = new Admin(savedUser, "General Administration", 1);
            adminRepository.save(admin);
        } else {
            // Customer gets a default savings account generated automatically
            String accNum = generateAccountNumber();
            Account account = new Account(savedUser, accNum, "SAVINGS", BigDecimal.ZERO, "ACTIVE");
            accountRepository.save(account);
        }

        return convertToDTO(savedUser);
    }

    @Transactional(readOnly = true)
    public UserDTO getUserProfile(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return convertToDTO(user);
    }

    @Transactional
    public UserDTO updateUserProfile(Long id, UserDTO dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        user.setFullName(dto.getFullName());
        user.setPhone(dto.getPhone());
        
        // If email is being changed, check uniqueness
        if (!user.getEmail().equalsIgnoreCase(dto.getEmail())) {
            if (userRepository.existsByEmail(dto.getEmail())) {
                throw new InvalidTransactionException("Email already in use");
            }
            user.setEmail(dto.getEmail());
        }

        User updatedUser = userRepository.save(user);
        return convertToDTO(updatedUser);
    }

    @Transactional
    public void changePassword(Long id, PasswordChangeRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getOldPassword(), user.getPassword())) {
            throw new InvalidTransactionException("Incorrect old password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional
    public UserDTO setUserStatus(Long userId, String status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String formattedStatus = status.toUpperCase();
        if (!"ACTIVE".equals(formattedStatus) && !"INACTIVE".equals(formattedStatus)) {
            throw new InvalidTransactionException("Status must be ACTIVE or INACTIVE");
        }

        user.setStatus(formattedStatus);
        User updated = userRepository.save(user);
        return convertToDTO(updated);
    }

    // Helper method to generate account number (Format: FV-XXXXXXXX)
    private String generateAccountNumber() {
        String num;
        do {
            int randomNum = 10000000 + random.nextInt(90000000);
            num = "FV-" + randomNum;
        } while (accountRepository.existsByAccountNumber(num));
        return num;
    }

    // Convert Entity to DTO
    public UserDTO convertToDTO(User user) {
        return new UserDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                user.getPhone(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }
}
