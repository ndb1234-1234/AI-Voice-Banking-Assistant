package com.aibankingassistant.service.impl;

import com.aibankingassistant.dto.request.CreateAccountRequest;
import com.aibankingassistant.dto.response.AccountResponse;
import com.aibankingassistant.dto.response.BalanceResponse;
import com.aibankingassistant.entity.Account;
import com.aibankingassistant.entity.User;
import com.aibankingassistant.entity.enums.AccountStatus;
import com.aibankingassistant.exception.ResourceNotFoundException;
import com.aibankingassistant.exception.UnauthorizedException;
import com.aibankingassistant.mapper.AccountMapper;
import com.aibankingassistant.repository.AccountRepository;
import com.aibankingassistant.repository.UserRepository;
import com.aibankingassistant.service.AccountService;
import com.aibankingassistant.util.AccountNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final AccountMapper accountMapper;
    private final AccountNumberGenerator accountNumberGenerator;

    @Override
    @Transactional
    public AccountResponse createAccount(String email, CreateAccountRequest request) {
        User user = findUserByEmail(email);

        String accountNumber;
        do {
            accountNumber = accountNumberGenerator.generate();
        } while (accountRepository.existsByAccountNumber(accountNumber));

        Account account = Account.builder()
                .user(user)
                .accountNumber(accountNumber)
                .accountType(request.getAccountType())
                .currency(request.getCurrency() != null ? request.getCurrency() : "INR")
                .accountStatus(AccountStatus.ACTIVE)
                .build();

        return accountMapper.toResponse(accountRepository.save(account));
    }

    @Override
    public List<AccountResponse> getAccounts(String email) {
        User user = findUserByEmail(email);
        return accountRepository.findByUserId(user.getId())
                .stream().map(accountMapper::toResponse).toList();
    }

    @Override
    public AccountResponse getAccountById(String email, Long accountId) {
        Account account = findAccountById(accountId);
        verifyOwnership(email, account);
        return accountMapper.toResponse(account);
    }

    @Override
    public BalanceResponse getBalance(String email, Long accountId) {
        Account account = findAccountById(accountId);
        verifyOwnership(email, account);
        return BalanceResponse.builder()
                .accountId(account.getId())
                .accountNumber(account.getAccountNumber())
                .balance(account.getBalance())
                .currency(account.getCurrency())
                .build();
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private Account findAccountById(Long id) {
        return accountRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", id));
    }

    private void verifyOwnership(String email, Account account) {
        if (!account.getUser().getEmail().equals(email)) {
            throw new UnauthorizedException("You do not own this account");
        }
    }
}
