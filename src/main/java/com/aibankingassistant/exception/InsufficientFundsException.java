package com.aibankingassistant.exception;

import java.math.BigDecimal;

public class InsufficientFundsException extends RuntimeException {
    public InsufficientFundsException(BigDecimal balance, BigDecimal amount) {
        super(String.format("Insufficient funds. Available balance: %.2f, Requested: %.2f", balance, amount));
    }
}
