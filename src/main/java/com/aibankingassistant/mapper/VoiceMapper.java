package com.aibankingassistant.mapper;

import com.aibankingassistant.dto.response.VoiceResponse;
import com.aibankingassistant.entity.VoiceLog;
import org.springframework.stereotype.Component;

@Component
public class VoiceMapper {

    public VoiceResponse toResponse(VoiceLog voiceLog) {
        return VoiceResponse.builder()
                .id(voiceLog.getId())
                .audioFileName(voiceLog.getAudioFileName())
                .transcribedText(voiceLog.getTranscribedText())
                .processingStatus(voiceLog.getProcessingStatus())
                .createdAt(voiceLog.getCreatedAt())
                .build();
    }
}
