package com.aibankingassistant.repository;

import com.aibankingassistant.entity.VoiceLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VoiceLogRepository extends JpaRepository<VoiceLog, Long> {
    Page<VoiceLog> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    long countByUserId(Long userId);
}
