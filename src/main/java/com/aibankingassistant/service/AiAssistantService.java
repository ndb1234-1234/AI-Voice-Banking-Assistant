package com.aibankingassistant.service;

import com.aibankingassistant.dto.response.ChatResponse;
import com.aibankingassistant.dto.response.VoiceResponse;
import org.springframework.web.multipart.MultipartFile;

public interface AiAssistantService {

    ChatResponse processTextMessage(String email, String message, String language);

    VoiceResponse processVoiceAudio(String email, MultipartFile audioFile, String language);
}
