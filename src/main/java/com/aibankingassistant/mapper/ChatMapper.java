package com.aibankingassistant.mapper;

import com.aibankingassistant.dto.response.ChatResponse;
import com.aibankingassistant.entity.ChatHistory;
import org.springframework.stereotype.Component;

@Component
public class ChatMapper {

    public ChatResponse toResponse(ChatHistory chat) {
        return ChatResponse.builder()
                .id(chat.getId())
                .userMessage(chat.getUserMessage())
                .assistantResponse(chat.getAssistantResponse())
                .createdAt(chat.getCreatedAt())
                .build();
    }
}
