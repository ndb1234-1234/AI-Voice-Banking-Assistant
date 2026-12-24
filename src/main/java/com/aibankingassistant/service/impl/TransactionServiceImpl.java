package com.aibankingassistant.service.impl;

import com.aibankingassistant.dto.request.DepositRequest;
import com.aibankingassistant.dto.request.TransferRequest;
import com.aibankingassistant.dto.request.WithdrawRequest;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.dto.response.TransactionResponse;
import com.aibankingassistant.entity.Account;
import com.aibankingassistant.entity.Transaction;
import com.aibankingassistant.entity.User;
import com.aibankingassistant.entity.enums.AccountStatus;
import com.aibankingassistant.entity.enums.TransactionStatus;
import com.aibankingassistant.entity.enums.TransactionType;
import com.aibankingassistant.exception.BadRequestException;
import com.aibankingassistant.exception.InsufficientFundsException;
import com.aibankingassistant.exception.ResourceNotFoundException;
import com.aibankingassistant.exception.UnauthorizedException;
import com.aibankingassistant.mapper.TransactionMapper;
import com.aibankingassistant.repository.AccountRepository;
import com.aibankingassistant.repository.TransactionRepository;
import com.aibankingassistant.repository.UserRepository;
import com.aibankingassistant.service.TransactionService;
import com.aibankingassistant.util.ReferenceNumberGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionServiceImpl implements TransactionService {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final UserRepository userRepository;
    private final TransactionMapper transactionMapper;
    private final ReferenceNumberGenerator referenceNumberGenerator;
    private final com.aibankingassistant.service.NotificationService notificationService;

    @Override
    @Transactional
    public TransactionResponse deposit(String email, DepositRequest request) {
        Account account = findAndValidateAccount(request.getAccountId(), email);
        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);

        Transaction txn = Transaction.builder()
                .receiverAccount(account)
                .transactionType(TransactionType.DEPOSIT)
                .amount(request.getAmount())
                .description(request.getDescription())
                .referenceNumber(generateUniqueRef())
                .status(TransactionStatus.COMPLETED)
                .build();

        log.info("Deposit of {} to account {}", request.getAmount(), account.getAccountNumber());
        Transaction savedTxn = transactionRepository.save(txn);
        notificationService.sendTransactionAlert(account.getUser().getEmail(), account.getUser().getPhone(), "DEPOSIT", request.getAmount(), savedTxn.getReferenceNumber(), account.getAccountNumber());
        return transactionMapper.toResponse(savedTxn);
    }

    @Override
    @Transactional
    public TransactionResponse withdraw(String email, WithdrawRequest request) {
        Account account = findAndValidateAccount(request.getAccountId(), email);

        if (account.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientFundsException(account.getBalance(), request.getAmount());
        }

        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);

        Transaction txn = Transaction.builder()
                .senderAccount(account)
                .transactionType(TransactionType.WITHDRAWAL)
                .amount(request.getAmount())
                .description(request.getDescription())
                .referenceNumber(generateUniqueRef())
                .status(TransactionStatus.COMPLETED)
                .build();

        log.info("Withdrawal of {} from account {}", request.getAmount(), account.getAccountNumber());
        Transaction savedTxn = transactionRepository.save(txn);
        notificationService.sendTransactionAlert(account.getUser().getEmail(), account.getUser().getPhone(), "WITHDRAWAL", request.getAmount(), savedTxn.getReferenceNumber(), account.getAccountNumber());
        return transactionMapper.toResponse(savedTxn);
    }

    @Override
    @Transactional
    public TransactionResponse transfer(String email, TransferRequest request) {
        if (request.getSenderAccountId().equals(request.getReceiverAccountId())) {
            throw new BadRequestException("Cannot transfer to the same account");
        }

        Account sender = findAndValidateAccount(request.getSenderAccountId(), email);
        Account receiver = accountRepository.findById(request.getReceiverAccountId())
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", request.getReceiverAccountId()));

        if (receiver.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new BadRequestException("Receiver account is not active");
        }

        if (sender.getBalance().compareTo(request.getAmount()) < 0) {
            throw new InsufficientFundsException(sender.getBalance(), request.getAmount());
        }

        sender.setBalance(sender.getBalance().subtract(request.getAmount()));
        receiver.setBalance(receiver.getBalance().add(request.getAmount()));
        accountRepository.save(sender);
        accountRepository.save(receiver);

        Transaction txn = Transaction.builder()
                .senderAccount(sender)
                .receiverAccount(receiver)
                .transactionType(TransactionType.TRANSFER)
                .amount(request.getAmount())
                .description(request.getDescription())
                .referenceNumber(generateUniqueRef())
                .status(TransactionStatus.COMPLETED)
                .build();

        log.info("Transfer of {} from {} to {}", request.getAmount(),
                sender.getAccountNumber(), receiver.getAccountNumber());
        Transaction savedTxn = transactionRepository.save(txn);
        notificationService.sendTransactionAlert(sender.getUser().getEmail(), sender.getUser().getPhone(), "TRANSFER (DEBIT)", request.getAmount(), savedTxn.getReferenceNumber(), sender.getAccountNumber());
        if (receiver.getUser() != null) {
            notificationService.sendTransactionAlert(receiver.getUser().getEmail(), receiver.getUser().getPhone(), "TRANSFER (CREDIT)", request.getAmount(), savedTxn.getReferenceNumber(), receiver.getAccountNumber());
        }
        return transactionMapper.toResponse(savedTxn);
    }

    @Override
    public PagedResponse<TransactionResponse> getTransactionHistory(String email, int page, int size) {
        User user = findUserByEmail(email);
        Page<Transaction> transactions = transactionRepository.findAllByUserId(
                user.getId(), PageRequest.of(page, size));
        return buildPagedResponse(transactions);
    }

    @Override
    public TransactionResponse getTransactionById(String email, Long transactionId) {
        Transaction txn = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", transactionId));
        return transactionMapper.toResponse(txn);
    }

    private Account findAndValidateAccount(Long accountId, String email) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new ResourceNotFoundException("Account", "id", accountId));
        if (!account.getUser().getEmail().equals(email)) {
            throw new UnauthorizedException("You do not own this account");
        }
        if (account.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new BadRequestException("Account is not active");
        }
        return account;
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private String generateUniqueRef() {
        String ref;
        do {
            ref = referenceNumberGenerator.generate();
        } while (transactionRepository.existsByReferenceNumber(ref));
        return ref;
    }

    private PagedResponse<TransactionResponse> buildPagedResponse(Page<Transaction> page) {
        return PagedResponse.<TransactionResponse>builder()
                .content(page.getContent().stream().map(transactionMapper::toResponse).toList())
                .page(page.getNumber())
                .size(page.getSize())
                .totalElements(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .last(page.isLast())
                .build();
    }
}
