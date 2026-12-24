package com.aibankingassistant.service.impl;

import com.aibankingassistant.dto.request.VoiceRequest;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.dto.response.VoiceResponse;
import com.aibankingassistant.entity.User;
import com.aibankingassistant.entity.VoiceLog;
import com.aibankingassistant.entity.enums.ProcessingStatus;
import com.aibankingassistant.exception.ResourceNotFoundException;
import com.aibankingassistant.mapper.VoiceMapper;
import com.aibankingassistant.repository.UserRepository;
import com.aibankingassistant.repository.VoiceLogRepository;
import com.aibankingassistant.service.VoiceService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class VoiceServiceImpl implements VoiceService {

    private final VoiceLogRepository voiceLogRepository;
    private final UserRepository userRepository;
    private final VoiceMapper voiceMapper;

    @Override
    @Transactional
    public VoiceResponse saveVoiceLog(String email, VoiceRequest request) {
        User user = findUserByEmail(email);

        VoiceLog voiceLog = VoiceLog.builder()
                .user(user)
                .audioFileName(request.getAudioFileName())
                .transcribedText(request.getTranscribedText())
                .processingStatus(ProcessingStatus.COMPLETED)
                .build();

        return voiceMapper.toResponse(voiceLogRepository.save(voiceLog));
    }

    @Override
    public PagedResponse<VoiceResponse> getVoiceHistory(String email, int page, int size) {
        User user = findUserByEmail(email);
        Page<VoiceLog> logs = voiceLogRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId(), PageRequest.of(page, size));
        return PagedResponse.<VoiceResponse>builder()
                .content(logs.getContent().stream().map(voiceMapper::toResponse).toList())
                .page(logs.getNumber())
                .size(logs.getSize())
                .totalElements(logs.getTotalElements())
                .totalPages(logs.getTotalPages())
                .last(logs.isLast())
                .build();
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
