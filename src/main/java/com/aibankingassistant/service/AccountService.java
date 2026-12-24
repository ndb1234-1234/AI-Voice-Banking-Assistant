package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.CreateAccountRequest;
import com.aibankingassistant.dto.response.AccountResponse;
import com.aibankingassistant.dto.response.BalanceResponse;

import java.util.List;

public interface AccountService {
    AccountResponse createAccount(String email, CreateAccountRequest request);
    List<AccountResponse> getAccounts(String email);
    AccountResponse getAccountById(String email, Long accountId);
    BalanceResponse getBalance(String email, Long accountId);
}
