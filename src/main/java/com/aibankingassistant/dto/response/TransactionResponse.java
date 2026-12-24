package com.aibankingassistant.dto.response;

import com.aibankingassistant.entity.enums.TransactionStatus;
import com.aibankingassistant.entity.enums.TransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponse {
    private Long id;
    private Long senderAccountId;
    private Long receiverAccountId;
    private TransactionType transactionType;
    private BigDecimal amount;
    private String description;
    private String referenceNumber;
    private TransactionStatus status;
    private LocalDateTime createdAt;
}
