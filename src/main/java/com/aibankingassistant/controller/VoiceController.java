package com.aibankingassistant.controller;

import com.aibankingassistant.dto.request.VoiceRequest;
import com.aibankingassistant.dto.response.ApiResponse;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.dto.response.VoiceResponse;
import com.aibankingassistant.service.VoiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/voice")
@RequiredArgsConstructor
@Tag(name = "Voice Management", description = "Voice log endpoints")
@SecurityRequirement(name = "BearerAuth")
public class VoiceController {

    private final VoiceService voiceService;
    private final com.aibankingassistant.service.AiAssistantService aiAssistantService;

    @PostMapping(value = "/process", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Process speech audio with Whisper STT and AI Assistant")
    public ResponseEntity<ApiResponse<VoiceResponse>> processVoice(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam("audio") org.springframework.web.multipart.MultipartFile audioFile,
            @RequestParam(value = "language", required = false) String language) {
        VoiceResponse response = aiAssistantService.processVoiceAudio(userDetails.getUsername(), audioFile, language);
        return ResponseEntity.ok(ApiResponse.success("Voice processed successfully", response));
    }

    @PostMapping
    @Operation(summary = "Submit a voice log")
    public ResponseEntity<ApiResponse<VoiceResponse>> submitVoice(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody VoiceRequest request) {
        VoiceResponse response = voiceService.saveVoiceLog(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Voice log saved", response));
    }

    @GetMapping("/history")
    @Operation(summary = "Get voice history")
    public ResponseEntity<ApiResponse<PagedResponse<VoiceResponse>>> getVoiceHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PagedResponse<VoiceResponse> history = voiceService.getVoiceHistory(
                userDetails.getUsername(), page, size);
        return ResponseEntity.ok(ApiResponse.success("Voice history retrieved", history));
    }
}
