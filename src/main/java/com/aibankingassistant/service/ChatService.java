package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.ChatRequest;
import com.aibankingassistant.dto.response.ChatResponse;
import com.aibankingassistant.dto.response.PagedResponse;

public interface ChatService {
    ChatResponse saveChat(String email, ChatRequest request);
    PagedResponse<ChatResponse> getChatHistory(String email, int page, int size);
    void deleteChatHistory(String email);
}
