package com.aibankingassistant.dto.request;

import com.aibankingassistant.entity.enums.OtpPurpose;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SendOtpRequest {

    @NotBlank(message = "Identifier (email or phone) is required")
    private String identifier;

    @NotNull(message = "OTP purpose is required")
    private OtpPurpose purpose;

    private String channel; // "EMAIL" or "SMS"
}
