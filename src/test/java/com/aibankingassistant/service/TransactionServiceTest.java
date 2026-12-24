package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.DepositRequest;
import com.aibankingassistant.dto.request.TransferRequest;
import com.aibankingassistant.dto.request.WithdrawRequest;
import com.aibankingassistant.dto.response.TransactionResponse;
import com.aibankingassistant.entity.Account;
import com.aibankingassistant.entity.Transaction;
import com.aibankingassistant.entity.User;
import com.aibankingassistant.entity.enums.AccountStatus;
import com.aibankingassistant.entity.enums.TransactionStatus;
import com.aibankingassistant.entity.enums.TransactionType;
import com.aibankingassistant.exception.BadRequestException;
import com.aibankingassistant.exception.InsufficientFundsException;
import com.aibankingassistant.exception.UnauthorizedException;
import com.aibankingassistant.mapper.TransactionMapper;
import com.aibankingassistant.repository.AccountRepository;
import com.aibankingassistant.repository.TransactionRepository;
import com.aibankingassistant.repository.UserRepository;
import com.aibankingassistant.service.impl.TransactionServiceImpl;
import com.aibankingassistant.util.ReferenceNumberGenerator;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TransactionMapper transactionMapper;

    @Mock
    private ReferenceNumberGenerator referenceNumberGenerator;

    @Mock
    private com.aibankingassistant.service.NotificationService notificationService;

    @InjectMocks
    private TransactionServiceImpl transactionService;

    private User user;
    private Account senderAccount;
    private Account receiverAccount;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .email("user@aibank.com")
                .fullName("Test User")
                .build();

        senderAccount = Account.builder()
                .id(101L)
                .user(user)
                .accountNumber("ACC100000000001")
                .balance(new BigDecimal("5000.00"))
                .accountStatus(AccountStatus.ACTIVE)
                .currency("INR")
                .build();

        User receiverUser = User.builder()
                .id(2L)
                .email("receiver@aibank.com")
                .fullName("Receiver User")
                .build();

        receiverAccount = Account.builder()
                .id(102L)
                .user(receiverUser)
                .accountNumber("ACC100000000002")
                .balance(new BigDecimal("1000.00"))
                .accountStatus(AccountStatus.ACTIVE)
                .currency("INR")
                .build();
    }

    @Test
    void testDeposit_Success() {
        DepositRequest request = DepositRequest.builder()
                .accountId(101L)
                .amount(new BigDecimal("1500.00"))
                .description("Salary Deposit")
                .build();

        when(accountRepository.findById(101L)).thenReturn(Optional.of(senderAccount));
        when(referenceNumberGenerator.generate()).thenReturn("TXN12345678");
        when(transactionRepository.existsByReferenceNumber("TXN12345678")).thenReturn(false);
        when(accountRepository.save(any(Account.class))).thenReturn(senderAccount);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(transactionMapper.toResponse(any(Transaction.class))).thenReturn(
                TransactionResponse.builder()
                        .amount(new BigDecimal("1500.00"))
                        .status(TransactionStatus.COMPLETED)
                        .transactionType(TransactionType.DEPOSIT)
                        .referenceNumber("TXN12345678")
                        .build()
        );

        TransactionResponse response = transactionService.deposit("user@aibank.com", request);

        assertNotNull(response);
        assertEquals(new BigDecimal("1500.00"), response.getAmount());
        assertEquals(new BigDecimal("6500.00"), senderAccount.getBalance());
        verify(accountRepository, times(1)).save(senderAccount);
    }

    @Test
    void testWithdraw_InsufficientFunds() {
        WithdrawRequest request = WithdrawRequest.builder()
                .accountId(101L)
                .amount(new BigDecimal("10000.00"))
                .description("ATM withdrawal")
                .build();

        when(accountRepository.findById(101L)).thenReturn(Optional.of(senderAccount));

        assertThrows(InsufficientFundsException.class, () ->
                transactionService.withdraw("user@aibank.com", request));
    }

    @Test
    void testTransfer_SelfTransfer_ThrowsBadRequest() {
        TransferRequest request = TransferRequest.builder()
                .senderAccountId(101L)
                .receiverAccountId(101L)
                .amount(new BigDecimal("500.00"))
                .build();

        assertThrows(BadRequestException.class, () ->
                transactionService.transfer("user@aibank.com", request));
    }

    @Test
    void testTransfer_Success() {
        TransferRequest request = TransferRequest.builder()
                .senderAccountId(101L)
                .receiverAccountId(102L)
                .amount(new BigDecimal("2000.00"))
                .description("Rent Payment")
                .build();

        when(accountRepository.findById(101L)).thenReturn(Optional.of(senderAccount));
        when(accountRepository.findById(102L)).thenReturn(Optional.of(receiverAccount));
        when(referenceNumberGenerator.generate()).thenReturn("TXN87654321");
        when(transactionRepository.existsByReferenceNumber("TXN87654321")).thenReturn(false);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(transactionMapper.toResponse(any(Transaction.class))).thenReturn(
                TransactionResponse.builder()
                        .amount(new BigDecimal("2000.00"))
                        .status(TransactionStatus.COMPLETED)
                        .transactionType(TransactionType.TRANSFER)
                        .referenceNumber("TXN87654321")
                        .build()
        );

        TransactionResponse response = transactionService.transfer("user@aibank.com", request);

        assertNotNull(response);
        assertEquals(new BigDecimal("3000.00"), senderAccount.getBalance());
        assertEquals(new BigDecimal("3000.00"), receiverAccount.getBalance());
        verify(accountRepository, times(1)).save(senderAccount);
        verify(accountRepository, times(1)).save(receiverAccount);
    }

    @Test
    void testTransfer_InsufficientFunds_ThrowsException() {
        TransferRequest request = TransferRequest.builder()
                .senderAccountId(101L)
                .receiverAccountId(102L)
                .amount(new BigDecimal("10000.00"))
                .description("Overdraft attempt")
                .build();

        when(accountRepository.findById(101L)).thenReturn(Optional.of(senderAccount));
        when(accountRepository.findById(102L)).thenReturn(Optional.of(receiverAccount));

        assertThrows(InsufficientFundsException.class, () ->
                transactionService.transfer("user@aibank.com", request));

        assertEquals(new BigDecimal("5000.00"), senderAccount.getBalance());
        assertEquals(new BigDecimal("1000.00"), receiverAccount.getBalance());
        verify(transactionRepository, never()).save(any(Transaction.class));
    }

    @Test
    void testTransfer_RahulSharma_VoiceAmount500_Success() {
        TransferRequest request = TransferRequest.builder()
                .senderAccountId(101L)
                .receiverAccountId(102L)
                .amount(new BigDecimal("500.00"))
                .description("Voice Transfer to Rahul Sharma")
                .build();

        when(accountRepository.findById(101L)).thenReturn(Optional.of(senderAccount));
        when(accountRepository.findById(102L)).thenReturn(Optional.of(receiverAccount));
        when(referenceNumberGenerator.generate()).thenReturn("TXN500RAHUL");
        when(transactionRepository.existsByReferenceNumber("TXN500RAHUL")).thenReturn(false);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(transactionMapper.toResponse(any(Transaction.class))).thenReturn(
                TransactionResponse.builder()
                        .amount(new BigDecimal("500.00"))
                        .status(TransactionStatus.COMPLETED)
                        .transactionType(TransactionType.TRANSFER)
                        .referenceNumber("TXN500RAHUL")
                        .build()
        );

        TransactionResponse response = transactionService.transfer("user@aibank.com", request);

        assertNotNull(response);
        assertEquals(new BigDecimal("4500.00"), senderAccount.getBalance());
        assertEquals(new BigDecimal("1500.00"), receiverAccount.getBalance());
        verify(transactionRepository, times(1)).save(any(Transaction.class));
    }

    @Test
    void testUnauthorizedAccountAccess() {
        DepositRequest request = DepositRequest.builder()
                .accountId(101L)
                .amount(new BigDecimal("100.00"))
                .build();

        when(accountRepository.findById(101L)).thenReturn(Optional.of(senderAccount));

        assertThrows(UnauthorizedException.class, () ->
                transactionService.deposit("attacker@evil.com", request));
    }
}
