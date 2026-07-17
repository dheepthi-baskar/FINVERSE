package com.finverse.bank.service;

import com.finverse.bank.dto.BeneficiaryDTO;
import com.finverse.bank.entity.Beneficiary;
import com.finverse.bank.entity.User;
import com.finverse.bank.exception.InvalidTransactionException;
import com.finverse.bank.exception.ResourceNotFoundException;
import com.finverse.bank.repository.BeneficiaryRepository;
import com.finverse.bank.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BeneficiaryService {

    private final BeneficiaryRepository beneficiaryRepository;
    private final UserRepository userRepository;

    public BeneficiaryService(BeneficiaryRepository beneficiaryRepository, UserRepository userRepository) {
        this.beneficiaryRepository = beneficiaryRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public BeneficiaryDTO addBeneficiary(Long userId, BeneficiaryDTO dto) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // Check if already exists in beneficiary list
        if (beneficiaryRepository.findByUserIdAndAccountNumber(userId, dto.getAccountNumber()).isPresent()) {
            throw new InvalidTransactionException("Beneficiary with this account number already exists");
        }

        Beneficiary beneficiary = new Beneficiary(
                user,
                dto.getName(),
                dto.getAccountNumber(),
                dto.getBankName()
        );

        Beneficiary saved = beneficiaryRepository.save(beneficiary);
        return convertToDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<BeneficiaryDTO> getBeneficiariesByUserId(Long userId) {
        return beneficiaryRepository.findByUserId(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void deleteBeneficiary(Long userId, Long beneficiaryId) {
        Beneficiary beneficiary = beneficiaryRepository.findById(beneficiaryId)
                .orElseThrow(() -> new ResourceNotFoundException("Beneficiary not found"));

        if (!beneficiary.getUser().getId().equals(userId)) {
            throw new InvalidTransactionException("Unauthorized beneficiary modification");
        }

        beneficiaryRepository.delete(beneficiary);
    }

    public BeneficiaryDTO convertToDTO(Beneficiary beneficiary) {
        return new BeneficiaryDTO(
                beneficiary.getId(),
                beneficiary.getUser().getId(),
                beneficiary.getName(),
                beneficiary.getAccountNumber(),
                beneficiary.getBankName(),
                beneficiary.getCreatedAt()
        );
    }
}
