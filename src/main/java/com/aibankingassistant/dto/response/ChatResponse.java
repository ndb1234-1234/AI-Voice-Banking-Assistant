package com.aibankingassistant.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatResponse {
    private Long id;
    private String userMessage;
    private String assistantResponse;
    private String intent;
    private String language;
    private String audioBase64;
    private Boolean actionRequired;
    private String actionPayload;
    private LocalDateTime createdAt;
}
