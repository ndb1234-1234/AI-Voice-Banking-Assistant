package com.aibankingassistant.service;

import com.aibankingassistant.dto.request.VoiceRequest;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.dto.response.VoiceResponse;

public interface VoiceService {
    VoiceResponse saveVoiceLog(String email, VoiceRequest request);
    PagedResponse<VoiceResponse> getVoiceHistory(String email, int page, int size);
}
