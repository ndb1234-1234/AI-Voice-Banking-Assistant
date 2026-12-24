package com.aibankingassistant.service.impl;

import com.aibankingassistant.dto.request.SendOtpRequest;
import com.aibankingassistant.dto.request.VerifyOtpRequest;
import com.aibankingassistant.dto.response.OtpResponse;
import com.aibankingassistant.entity.OtpVerification;
import com.aibankingassistant.exception.BadRequestException;
import com.aibankingassistant.repository.OtpVerificationRepository;
import com.aibankingassistant.service.NotificationService;
import com.aibankingassistant.service.OtpService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class OtpServiceImpl implements OtpService {

    private final OtpVerificationRepository otpVerificationRepository;
    private final NotificationService notificationService;
    private final SecureRandom secureRandom = new SecureRandom();

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final int MAX_ATTEMPTS = 3;

    @Override
    @Transactional
    public OtpResponse sendOtp(SendOtpRequest request) {
        String identifier = request.getIdentifier().trim().toLowerCase();

        // Rate-limiting check: do not resend if last OTP was created < 30 seconds ago
        Optional<OtpVerification> existing = otpVerificationRepository
                .findTopByIdentifierAndPurposeAndVerifiedFalseOrderByCreatedAtDesc(identifier, request.getPurpose());

        if (existing.isPresent()) {
            OtpVerification lastOtp = existing.get();
            if (lastOtp.getCreatedAt() != null && lastOtp.getCreatedAt().plusSeconds(30).isAfter(LocalDateTime.now())) {
                throw new BadRequestException("Please wait 30 seconds before requesting a new OTP code");
            }
        }

        // Generate cryptographically secure 6-digit OTP code
        int codeInt = 100000 + secureRandom.nextInt(900000);
        String otpCode = String.valueOf(codeInt);
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES);

        OtpVerification otp = OtpVerification.builder()
                .identifier(identifier)
                .otpCode(otpCode)
                .purpose(request.getPurpose())
                .attempts(0)
                .maxAttempts(MAX_ATTEMPTS)
                .expiresAt(expiresAt)
                .verified(false)
                .build();

        otpVerificationRepository.save(otp);
        log.info("Saved OTP for identifier: {} (Purpose: {})", identifier, request.getPurpose());

        // Dispatch via Email / SMS
        if (identifier.contains("@")) {
            notificationService.sendOtpEmail(identifier, otpCode, request.getPurpose().name());
        } else {
            notificationService.sendOtpSms(identifier, otpCode, request.getPurpose().name());
        }

        return OtpResponse.builder()
                .identifier(identifier)
                .purpose(request.getPurpose())
                .verified(false)
                .message("Verification code dispatched to " + maskIdentifier(identifier))
                .expiresAt(expiresAt)
                .build();
    }

    @Override
    @Transactional
    public OtpResponse verifyOtp(VerifyOtpRequest request) {
        String identifier = request.getIdentifier().trim().toLowerCase();

        OtpVerification otp = otpVerificationRepository
                .findTopByIdentifierAndPurposeAndVerifiedFalseOrderByCreatedAtDesc(identifier, request.getPurpose())
                .orElseThrow(() -> new BadRequestException("No active OTP request found for this identifier"));

        // Check if expired
        if (LocalDateTime.now().isAfter(otp.getExpiresAt())) {
            throw new BadRequestException("OTP code has expired. Please request a new one.");
        }

        // Check attempt count
        if (otp.getAttempts() >= otp.getMaxAttempts()) {
            throw new BadRequestException("Maximum OTP attempts exceeded. Please generate a new code.");
        }

        otp.setAttempts(otp.getAttempts() + 1);

        // Check code match
        if (!otp.getOtpCode().equals(request.getOtpCode().trim())) {
            otpVerificationRepository.save(otp);
            int remaining = otp.getMaxAttempts() - otp.getAttempts();
            throw new BadRequestException("Invalid OTP code. " + remaining + " attempt(s) remaining.");
        }

        // Mark as verified
        otp.setVerified(true);
        otpVerificationRepository.save(otp);
        log.info("OTP verified successfully for: {} (Purpose: {})", identifier, request.getPurpose());

        return OtpResponse.builder()
                .identifier(identifier)
                .purpose(request.getPurpose())
                .verified(true)
                .message("OTP verified successfully")
                .expiresAt(otp.getExpiresAt())
                .build();
    }

    private String maskIdentifier(String id) {
        if (id.contains("@")) {
            int at = id.indexOf('@');
            if (at <= 2) return id;
            return id.substring(0, 2) + "***" + id.substring(at - 1);
        }
        if (id.length() > 6) {
            return id.substring(0, 3) + "****" + id.substring(id.length() - 2);
        }
        return id;
    }
}
