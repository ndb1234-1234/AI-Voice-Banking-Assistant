package com.aibankingassistant.controller;

import com.aibankingassistant.dto.request.DepositRequest;
import com.aibankingassistant.dto.request.TransferRequest;
import com.aibankingassistant.dto.request.WithdrawRequest;
import com.aibankingassistant.dto.response.ApiResponse;
import com.aibankingassistant.dto.response.PagedResponse;
import com.aibankingassistant.dto.response.TransactionResponse;
import com.aibankingassistant.service.TransactionService;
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
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
@Tag(name = "Transaction Management", description = "Banking transaction endpoints")
@SecurityRequirement(name = "BearerAuth")
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/deposit")
    @Operation(summary = "Deposit money")
    public ResponseEntity<ApiResponse<TransactionResponse>> deposit(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody DepositRequest request) {
        TransactionResponse txn = transactionService.deposit(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Deposit successful", txn));
    }

    @PostMapping("/withdraw")
    @Operation(summary = "Withdraw money")
    public ResponseEntity<ApiResponse<TransactionResponse>> withdraw(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody WithdrawRequest request) {
        TransactionResponse txn = transactionService.withdraw(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Withdrawal successful", txn));
    }

    @PostMapping("/transfer")
    @Operation(summary = "Transfer money between accounts")
    public ResponseEntity<ApiResponse<TransactionResponse>> transfer(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody TransferRequest request) {
        TransactionResponse txn = transactionService.transfer(userDetails.getUsername(), request);
        return ResponseEntity.ok(ApiResponse.success("Transfer successful", txn));
    }

    @GetMapping("/history")
    @Operation(summary = "Get transaction history")
    public ResponseEntity<ApiResponse<PagedResponse<TransactionResponse>>> getHistory(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PagedResponse<TransactionResponse> history = transactionService.getTransactionHistory(
                userDetails.getUsername(), page, size);
        return ResponseEntity.ok(ApiResponse.success("Transaction history retrieved", history));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get transaction by ID")
    public ResponseEntity<ApiResponse<TransactionResponse>> getById(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable Long id) {
        TransactionResponse txn = transactionService.getTransactionById(userDetails.getUsername(), id);
        return ResponseEntity.ok(ApiResponse.success("Transaction retrieved", txn));
    }
}
