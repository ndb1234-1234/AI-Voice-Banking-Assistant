package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.DepositRequest;
import com.aibankingassistant.dto.request.TransferRequest;
import com.aibankingassistant.dto.request.WithdrawRequest;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.dto.response.TransactionResponse;

public interface TransactionService {
    TransactionResponse deposit(String email, DepositRequest request);
    TransactionResponse withdraw(String email, WithdrawRequest request);
    TransactionResponse transfer(String email, TransferRequest request);
    PagedResponse<TransactionResponse> getTransactionHistory(String email, int page, int size);
    TransactionResponse getTransactionById(String email, Long transactionId);
}
