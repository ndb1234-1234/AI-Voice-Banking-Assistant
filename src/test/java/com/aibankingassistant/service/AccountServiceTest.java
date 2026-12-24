package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.CreateAccountRequest;
import com.aibankingassistant.dto.response.AccountResponse;
import com.aibankingassistant.dto.response.BalanceResponse;
import com.aibankingassistant.entity.Account;
import com.aibankingassistant.entity.User;
import com.aibankingassistant.entity.enums.AccountStatus;
import com.aibankingassistant.entity.enums.AccountType;
import com.aibankingassistant.exception.UnauthorizedException;
import com.aibankingassistant.mapper.AccountMapper;
import com.aibankingassistant.repository.AccountRepository;
import com.aibankingassistant.repository.UserRepository;
import com.aibankingassistant.service.impl.AccountServiceImpl;
import com.aibankingassistant.util.AccountNumberGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private AccountMapper accountMapper;

    @Mock
    private AccountNumberGenerator accountNumberGenerator;

    @InjectMocks
    private AccountServiceImpl accountService;

    private User user;
    private Account account;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .email("testuser@aibank.com")
                .fullName("Test User")
                .build();

        account = Account.builder()
                .id(10L)
                .user(user)
                .accountNumber("ACC999888777666")
                .accountType(AccountType.SAVINGS)
                .balance(new BigDecimal("25000.00"))
                .currency("INR")
                .accountStatus(AccountStatus.ACTIVE)
                .build();
    }

    @Test
    void testCreateAccount_Success() {
        CreateAccountRequest request = CreateAccountRequest.builder()
                .accountType(AccountType.SAVINGS)
                .currency("INR")
                .build();

        when(userRepository.findByEmail("testuser@aibank.com")).thenReturn(Optional.of(user));
        when(accountNumberGenerator.generate()).thenReturn("ACC999888777666");
        when(accountRepository.existsByAccountNumber("ACC999888777666")).thenReturn(false);
        when(accountRepository.save(any(Account.class))).thenReturn(account);
        when(accountMapper.toResponse(any(Account.class))).thenReturn(
                AccountResponse.builder()
                        .id(10L)
                        .accountNumber("ACC999888777666")
                        .accountType(AccountType.SAVINGS)
                        .balance(BigDecimal.ZERO)
                        .currency("INR")
                        .accountStatus(AccountStatus.ACTIVE)
                        .build()
        );

        AccountResponse response = accountService.createAccount("testuser@aibank.com", request);

        assertNotNull(response);
        assertEquals("ACC999888777666", response.getAccountNumber());
        verify(accountRepository, times(1)).save(any(Account.class));
    }

    @Test
    void testGetBalance_Success() {
        when(accountRepository.findById(10L)).thenReturn(Optional.of(account));

        BalanceResponse balance = accountService.getBalance("testuser@aibank.com", 10L);

        assertNotNull(balance);
        assertEquals(new BigDecimal("25000.00"), balance.getBalance());
        assertEquals("INR", balance.getCurrency());
    }

    @Test
    void testGetBalance_UnauthorizedAccess() {
        when(accountRepository.findById(10L)).thenReturn(Optional.of(account));

        assertThrows(UnauthorizedException.class, () ->
                accountService.getBalance("stranger@evil.com", 10L));
    }

    @Test
    void testGetAccounts_Success() {
        when(userRepository.findByEmail("testuser@aibank.com")).thenReturn(Optional.of(user));
        when(accountRepository.findByUserId(1L)).thenReturn(List.of(account));
        when(accountMapper.toResponse(account)).thenReturn(
                AccountResponse.builder()
                        .id(10L)
                        .accountNumber("ACC999888777666")
                        .balance(new BigDecimal("25000.00"))
                        .build()
        );

        List<AccountResponse> accounts = accountService.getAccounts("testuser@aibank.com");

        assertNotNull(accounts);
        assertEquals(1, accounts.size());
        assertEquals("ACC999888777666", accounts.get(0).getAccountNumber());
    }
}
