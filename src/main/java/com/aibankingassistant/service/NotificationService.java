package com.aibankingassistant.service;

import java.math.BigDecimal;

public interface NotificationService {

    void sendOtpEmail(String toEmail, String otpCode, String purpose);

    void sendOtpSms(String toPhone, String otpCode, String purpose);

    void sendTransactionAlert(String email, String phone, String txnType, BigDecimal amount, String refNumber, String accountNo);

    void sendLoginAlert(String email, String ipAddress, String deviceInfo);
}
