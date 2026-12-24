package com.aibankingassistant.repository;

import com.aibankingassistant.entity.OtpVerification;
import com.aibankingassistant.entity.enums.OtpPurpose;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OtpVerificationRepository extends JpaRepository<OtpVerification, Long> {

    Optional<OtpVerification> findTopByIdentifierAndPurposeAndVerifiedFalseOrderByCreatedAtDesc(
            String identifier, OtpPurpose purpose);

    boolean existsByIdentifierAndPurposeAndVerifiedTrue(String identifier, OtpPurpose purpose);
}
