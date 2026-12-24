package com.aibankingassistant.dto.response;

import com.aibankingassistant.entity.enums.ProcessingStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VoiceResponse {
    private Long id;
    private String audioFileName;
    private String transcribedText;
    private ProcessingStatus processingStatus;
    private String detectedLanguage;
    private String intent;
    private String assistantResponse;
    private String audioBase64;
    private Boolean actionRequired;
    private String actionPayload;
    private LocalDateTime createdAt;
}
