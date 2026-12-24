package com.aibankingassistant.dto.request;

import lombok.Data;

@Data
public class VoiceRequest {
    private String audioFileName;
    private String transcribedText;
}
