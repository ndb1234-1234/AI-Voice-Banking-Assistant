package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.LoginRequest;
import com.aibankingassistant.dto.request.RefreshTokenRequest;
import com.aibankingassistant.dto.request.RegisterRequest;
import com.aibankingassistant.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refreshToken(RefreshTokenRequest request);
    void logout(String token);
}
