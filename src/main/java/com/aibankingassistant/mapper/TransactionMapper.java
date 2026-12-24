package com.aibankingassistant.mapper;

import com.aibankingassistant.dto.response.TransactionResponse;
import com.aibankingassistant.entity.Transaction;
import org.springframework.stereotype.Component;

@Component
public class TransactionMapper {

    public TransactionResponse toResponse(Transaction txn) {
        return TransactionResponse.builder()
                .id(txn.getId())
                .senderAccountId(txn.getSenderAccount() != null ? txn.getSenderAccount().getId() : null)
                .receiverAccountId(txn.getReceiverAccount() != null ? txn.getReceiverAccount().getId() : null)
                .transactionType(txn.getTransactionType())
                .amount(txn.getAmount())
                .description(txn.getDescription())
                .referenceNumber(txn.getReferenceNumber())
                .status(txn.getStatus())
                .createdAt(txn.getCreatedAt())
                .build();
    }
}
