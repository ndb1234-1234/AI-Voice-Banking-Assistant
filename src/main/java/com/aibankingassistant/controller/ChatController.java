package com.aibankingassistant.controller;

import com.aibankingassistant.dto.request.ChatRequest;
import com.aibankingassistant.dto.response.ApiResponse;
import com.aibankingassistant.dto.response.ChatResponse;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
@Tag(name = "Chat Management", description = "AI chat endpoints")
@SecurityRequirement(name = "BearerAuth")
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    @Operation(summary = "Send a chat message")
    public ResponseEntity<ApiResponse<ChatResponse>> sendMessage(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChatRequest request) {
        ChatResponse response = chatService.saveChat(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Message sent", response));
    }

    @GetMapping("/history")
    @Operation(summary = "Get chat history")
    public ResponseEntity<ApiResponse<PagedResponse<ChatResponse>>> getChatHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PagedResponse<ChatResponse> history = chatService.getChatHistory(
                userDetails.getUsername(), page, size);
        return ResponseEntity.ok(ApiResponse.success("Chat history retrieved", history));
    }

    @DeleteMapping("/history")
    @Operation(summary = "Delete all chat history")
    public ResponseEntity<ApiResponse<Void>> deleteChatHistory(
            @AuthenticationPrincipal UserDetails userDetails) {
        chatService.deleteChatHistory(userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Chat history deleted"));
    }
}
