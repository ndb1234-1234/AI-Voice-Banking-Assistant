package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.SendOtpRequest;
import com.aibankingassistant.dto.request.VerifyOtpRequest;
import com.aibankingassistant.dto.response.OtpResponse;

public interface OtpService {

    OtpResponse sendOtp(SendOtpRequest request);

    OtpResponse verifyOtp(VerifyOtpRequest request);
}
