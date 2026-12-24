package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.ChangePasswordRequest;
import com.aibankingassistant.dto.request.UpdateProfileRequest;
import com.aibankingassistant.dto.response.UserProfileResponse;

public interface UserService {
    UserProfileResponse getProfile(String email);
    UserProfileResponse updateProfile(String email, UpdateProfileRequest request);
    void changePassword(String email, ChangePasswordRequest request);
    void deactivateAccount(String email);
}
