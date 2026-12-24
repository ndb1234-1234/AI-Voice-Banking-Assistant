package com.aibankingassistant.service.impl;

import com.aibankingassistant.dto.request.ChatRequest;
import com.aibankingassistant.dto.response.ChatResponse;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.entity.ChatHistory;
import com.aibankingassistant.entity.User;
import com.aibankingassistant.exception.ResourceNotFoundException;
import com.aibankingassistant.mapper.ChatMapper;
import com.aibankingassistant.repository.ChatHistoryRepository;
import com.aibankingassistant.repository.UserRepository;
import com.aibankingassistant.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatHistoryRepository chatHistoryRepository;
    private final UserRepository userRepository;
    private final ChatMapper chatMapper;
    private final com.aibankingassistant.service.AiAssistantService aiAssistantService;

    @Override
    @Transactional
    public ChatResponse saveChat(String email, ChatRequest request) {
        return aiAssistantService.processTextMessage(email, request.getUserMessage(), null);
    }

    @Override
    public PagedResponse<ChatResponse> getChatHistory(String email, int page, int size) {
        User user = findUserByEmail(email);
        Page<ChatHistory> chats = chatHistoryRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(page, size));
        return PagedResponse.<ChatResponse>builder()
                .content(chats.getContent().stream().map(chatMapper::toResponse).toList())
                .page(chats.getNumber())
                .size(chats.getSize())
                .totalElements(chats.getTotalElements())
                .totalPages(chats.getTotalPages())
                .last(chats.isLast())
                .build();
    }

    @Override
    @Transactional
    public void deleteChatHistory(String email) {
        User user = findUserByEmail(email);
        chatHistoryRepository.deleteByUserId(user.getId());
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    private String generatePlaceholderResponse(String userMessage) {
        return "Thank you for your message: '" + userMessage +
               "'. This is a placeholder response. AI integration coming soon!";
    }
}
