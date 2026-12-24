package com.aibankingassistant.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ChatRequest {

    @NotBlank(message = "User message is required")
    private String userMessage;
}
