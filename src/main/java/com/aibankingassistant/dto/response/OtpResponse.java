package com.aibankingassistant.dto.response;

import com.aibankingassistant.entity.enums.OtpPurpose;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OtpResponse {
    private String identifier;
    private OtpPurpose purpose;
    private boolean verified;
    private String message;
    private LocalDateTime expiresAt;
}
