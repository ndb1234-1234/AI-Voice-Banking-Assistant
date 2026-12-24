package com.aibankingassistant.service.impl;

import com.aibankingassistant.dto.response.ChatResponse;
import com.aibankingassistant.dto.response.VoiceResponse;
import com.aibankingassistant.entity.Account;
import com.aibankingassistant.entity.ChatHistory;
import com.aibankingassistant.entity.Transaction;
import com.aibankingassistant.entity.User;
import com.aibankingassistant.entity.VoiceLog;
import com.aibankingassistant.entity.enums.ProcessingStatus;
import com.aibankingassistant.exception.ResourceNotFoundException;
import com.aibankingassistant.repository.AccountRepository;
import com.aibankingassistant.repository.ChatHistoryRepository;
import com.aibankingassistant.repository.TransactionRepository;
import com.aibankingassistant.repository.UserRepository;
import com.aibankingassistant.repository.VoiceLogRepository;
import com.aibankingassistant.service.AiAssistantService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiAssistantServiceImpl implements AiAssistantService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final ChatHistoryRepository chatHistoryRepository;
    private final VoiceLogRepository voiceLogRepository;
    private final RestTemplate restTemplate;

    @Value("${ai.service.url:http://localhost:8000}")
    private String aiServiceUrl;

    @Override
    @Transactional
    public ChatResponse processTextMessage(String email, String userMessage, String language) {
        User user = findUserByEmail(email);
        List<Account> accounts = accountRepository.findByUserId(user.getId());

        BigDecimal totalBalance = accounts.stream()
                .map(Account::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> bankingContext = buildFullBankingContext(user, accounts, totalBalance);
        List<Map<String, String>> conversationHistory = fetchRecentChatHistory(user);

        Map<String, Object> aiResult = callAiServiceProcessText(userMessage, language, bankingContext, conversationHistory);

        String intent = (String) aiResult.getOrDefault("intent", "UNKNOWN");
        String detectedLang = (String) aiResult.getOrDefault("language", (language != null ? language : "en"));
        String assistantResponse = (String) aiResult.getOrDefault("assistant_response",
                generateLocalAssistantResponse(intent, detectedLang, totalBalance, accounts));
        String audioBase64 = (String) aiResult.get("audio_base64");
        Boolean clarificationNeeded = (Boolean) aiResult.getOrDefault("clarification_needed", false);

        // Save conversation log
        ChatHistory chat = ChatHistory.builder()
                .user(user)
                .userMessage(userMessage)
                .assistantResponse(assistantResponse)
                .build();
        ChatHistory savedChat = chatHistoryRepository.save(chat);

        return ChatResponse.builder()
                .id(savedChat.getId())
                .userMessage(userMessage)
                .assistantResponse(assistantResponse)
                .intent(intent)
                .language(detectedLang)
                .audioBase64(audioBase64)
                .actionRequired(intent.equals("TRANSFER_MONEY") && !clarificationNeeded)
                .actionPayload((intent.equals("TRANSFER_MONEY") && !clarificationNeeded) ? buildTransferActionPayload(aiResult, accounts) : null)
                .createdAt(savedChat.getCreatedAt())
                .build();
    }

    @Override
    @Transactional
    public VoiceResponse processVoiceAudio(String email, MultipartFile audioFile, String language) {
        User user = findUserByEmail(email);
        List<Account> accounts = accountRepository.findByUserId(user.getId());

        BigDecimal totalBalance = accounts.stream()
                .map(Account::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> bankingContext = buildFullBankingContext(user, accounts, totalBalance);
        List<Map<String, String>> conversationHistory = fetchRecentChatHistory(user);

        Map<String, Object> aiResult = callAiServiceProcessVoice(audioFile, language, bankingContext, conversationHistory);

        String transcription = (String) aiResult.getOrDefault("transcription", "Voice message recorded");
        String intent = (String) aiResult.getOrDefault("intent", "UNKNOWN");
        String detectedLang = (String) aiResult.getOrDefault("detected_language", (language != null ? language : "en"));
        String assistantResponse = (String) aiResult.getOrDefault("assistant_response",
                generateLocalAssistantResponse(intent, detectedLang, totalBalance, accounts));
        String audioBase64 = (String) aiResult.get("audio_base64");
        Boolean clarificationNeeded = (Boolean) aiResult.getOrDefault("clarification_needed", false);
        boolean actionRequired = "TRANSFER_MONEY".equals(intent) && !Boolean.TRUE.equals(clarificationNeeded);
        String actionPayload = actionRequired ? buildTransferActionPayload(aiResult, accounts) : null;

        // Save voice log in DB
        VoiceLog voiceLog = VoiceLog.builder()
                .user(user)
                .audioFileName(audioFile.getOriginalFilename())
                .transcribedText(transcription)
                .processingStatus(ProcessingStatus.COMPLETED)
                .build();
        VoiceLog savedVoiceLog = voiceLogRepository.save(voiceLog);

        // Also save in chat history for conversation continuity
        ChatHistory chat = ChatHistory.builder()
                .user(user)
                .userMessage(transcription)
                .assistantResponse(assistantResponse)
                .build();
        chatHistoryRepository.save(chat);

        return VoiceResponse.builder()
                .id(savedVoiceLog.getId())
                .audioFileName(audioFile.getOriginalFilename())
                .transcribedText(transcription)
                .processingStatus(ProcessingStatus.COMPLETED)
                .detectedLanguage(detectedLang)
                .intent(intent)
                .assistantResponse(assistantResponse)
                .audioBase64(audioBase64)
                .actionRequired(actionRequired)
                .actionPayload(actionPayload)
                .createdAt(savedVoiceLog.getCreatedAt())
                .build();
    }

    private Map<String, Object> buildFullBankingContext(User user, List<Account> accounts, BigDecimal totalBalance) {
        Map<String, Object> ctx = new HashMap<>();
        ctx.put("balance", totalBalance.toString());
        ctx.put("currency", "INR");
        ctx.put("user_name", user.getFullName());
        ctx.put("email", user.getEmail());

        List<Map<String, Object>> accountList = accounts.stream().map(a -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", a.getId());
            m.put("account_number", a.getAccountNumber());
            m.put("account_type", a.getAccountType().name());
            m.put("balance", a.getBalance().toString());
            m.put("status", a.getAccountStatus().name());
            return m;
        }).toList();
        ctx.put("accounts", accountList);

        org.springframework.data.domain.Page<Transaction> txns = transactionRepository.findAllByUserId(
                user.getId(), org.springframework.data.domain.PageRequest.of(0, 15));
        List<Map<String, Object>> txnList = txns.getContent().stream().map(t -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", t.getId());
            m.put("type", t.getTransactionType().name());
            m.put("amount", t.getAmount().toString());
            m.put("description", t.getDescription());
            m.put("reference_number", t.getReferenceNumber());
            m.put("created_at", t.getCreatedAt() != null ? t.getCreatedAt().toString() : "");
            return m;
        }).toList();
        ctx.put("recent_transactions", txnList);

        return ctx;
    }

    private List<Map<String, String>> fetchRecentChatHistory(User user) {
        org.springframework.data.domain.Page<ChatHistory> chats = chatHistoryRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId(), org.springframework.data.domain.PageRequest.of(0, 6));
        List<ChatHistory> list = new ArrayList<>(chats.getContent());
        Collections.reverse(list); // Chronological order
        List<Map<String, String>> history = new ArrayList<>();
        for (ChatHistory c : list) {
            history.add(Map.of("role", "user", "content", c.getUserMessage()));
            history.add(Map.of("role", "assistant", "content", c.getAssistantResponse()));
        }
        return history;
    }

    private Map<String, Object> callAiServiceProcessText(
            String text, String language, Map<String, Object> bankingContext, List<Map<String, String>> conversationHistory) {
        try {
            String url = aiServiceUrl + "/process-text";
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("text", text);
            requestBody.put("language", language);
            requestBody.put("banking_context", bankingContext);
            requestBody.put("conversation_history", conversationHistory);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return (Map<String, Object>) response.getBody();
            }
        } catch (Exception e) {
            log.warn("AI service call /process-text failed: {}. Falling back to local assistant rules.", e.getMessage());
        }

        // Local fallback logic
        String balance = bankingContext.getOrDefault("balance", "0.00").toString();
        return localHeuristicIntent(text, language, balance);
    }

    private Map<String, Object> callAiServiceProcessVoice(
            MultipartFile file, String language, Map<String, Object> bankingContext, List<Map<String, String>> conversationHistory) {
        try {
            String url = aiServiceUrl + "/process-voice";

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.MULTIPART_FORM_DATA);

            MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
            ByteArrayResource fileResource = new ByteArrayResource(file.getBytes()) {
                @Override
                public String getFilename() {
                    return file.getOriginalFilename() != null ? file.getOriginalFilename() : "audio.wav";
                }
            };
            body.add("file", fileResource);
            if (language != null) body.add("language", language);
            body.add("balance", bankingContext.getOrDefault("balance", "0.00").toString());

            com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
            body.add("banking_context_json", mapper.writeValueAsString(bankingContext));
            body.add("conversation_history_json", mapper.writeValueAsString(conversationHistory));

            HttpEntity<MultiValueMap<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                return (Map<String, Object>) response.getBody();
            }
        } catch (Exception e) {
            log.warn("AI service call /process-voice failed: {}. Falling back to local placeholder.", e.getMessage());
        }

        String balance = bankingContext.getOrDefault("balance", "0.00").toString();
        Map<String, Object> fallback = new HashMap<>();
        fallback.put("transcription", "Voice request received from " + file.getOriginalFilename());
        fallback.put("detected_language", language != null ? language : "en");
        fallback.put("intent", "CHECK_BALANCE");
        fallback.put("assistant_response", "Your total balance across accounts is ₹" + balance + " INR.");
        return fallback;
    }

    private Map<String, Object> localHeuristicIntent(String text, String lang, String balance) {
        Map<String, Object> result = new HashMap<>();
        String lower = text.toLowerCase();
        String detectedLang = lang != null ? lang : detectLanguage(text);

        result.put("language", detectedLang);

        if (lower.contains("balance") || text.contains("बैलेंस") || text.contains("బ్యాలెన్స్")) {
            result.put("intent", "CHECK_BALANCE");
            if (detectedLang.equals("hi")) {
                result.put("assistant_response", "आपके खाते में कुल शेष राशि ₹" + balance + " INR है।");
            } else if (detectedLang.equals("te")) {
                result.put("assistant_response", "మీ ఖాతాలో మొత్తం బ్యాలెన్స్ ₹" + balance + " INR గా ఉంది.");
            } else {
                result.put("assistant_response", "Your total account balance is ₹" + balance + " INR.");
            }
        } else if (lower.contains("transfer") || lower.contains("send") || text.contains("ट्रांसफर") || text.contains("బదిలీ")) {
            result.put("intent", "TRANSFER_MONEY");
            result.put("clarification_needed", false);
            result.put("assistant_response", "Transfer request recognized. Please verify the amount and recipient account details to confirm.");
        } else if (lower.contains("history") || lower.contains("statement") || text.contains("लेनदेन") || text.contains("లావాదేవీలు")) {
            result.put("intent", "TRANSACTION_HISTORY");
            result.put("assistant_response", "Here is your recent banking transaction history.");
        } else if (lower.contains("hello") || lower.contains("hi") || text.contains("नमस्ते") || text.contains("నమస్కారం")) {
            result.put("intent", "GREETING");
            result.put("assistant_response", detectedLang.equals("te") ? "నమస్కారం! నేను మీ ఏఐ బ్యాంకింగ్ అసిస్టెంట్." :
                    detectedLang.equals("hi") ? "नमस्ते! मैं आपका एआई बैंकिंग सहायक हूँ।" :
                    "Hello! I am your AI Banking Assistant. How can I help you today?");
        } else {
            result.put("intent", "HELP");
            result.put("assistant_response", "I can help you check your balance, transfer money, and view transaction history.");
        }

        return result;
    }

    private String generateLocalAssistantResponse(String intent, String lang, BigDecimal balance, List<Account> accounts) {
        if ("CHECK_BALANCE".equals(intent)) {
            if ("te".equals(lang)) return "మీ ఖాతాలో ప్రస్తుత బ్యాలెన్స్ ₹" + balance + " గా ఉంది.";
            if ("hi".equals(lang)) return "आपके खाते में वर्तमान शेष राशि ₹" + balance + " है।";
            return "Your current balance is ₹" + balance + " INR.";
        }
        return "How can I assist you with your banking today?";
    }

    private String buildTransferActionPayload(Map<String, Object> aiResult, List<Account> accounts) {
        Map<String, Object> entities = (Map<String, Object>) aiResult.getOrDefault("entities", Collections.emptyMap());
        Long senderAccountId = accounts.isEmpty() ? null : accounts.get(0).getId();
        String senderAccNum = accounts.isEmpty() ? "" : accounts.get(0).getAccountNumber();
        BigDecimal senderBalance = accounts.isEmpty() ? BigDecimal.ZERO : accounts.get(0).getBalance();

        Object amt = entities.get("amount");
        Object accRef = entities.get("account_reference");
        Object recipient = entities.get("recipient");

        String recipientStr = "";
        if (recipient != null && !recipient.toString().trim().isEmpty()) {
            recipientStr = recipient.toString().trim();
        } else if (accRef != null) {
            recipientStr = accRef.toString().trim();
        }

        // Try to resolve receiver account if known
        Long receiverAccountId = null;
        String receiverAccNum = "";
        if (accRef != null) {
            Optional<Account> accOpt = accountRepository.findByAccountNumber(accRef.toString().trim());
            if (accOpt.isPresent()) {
                receiverAccountId = accOpt.get().getId();
                receiverAccNum = accOpt.get().getAccountNumber();
            }
        }
        if (receiverAccountId == null && !recipientStr.isEmpty()) {
            String lowerRec = recipientStr.toLowerCase();
            if (lowerRec.contains("rahul")) {
                receiverAccountId = 2L;
                receiverAccNum = "ACC100000000002";
            } else if (lowerRec.contains("priya")) {
                receiverAccountId = 3L;
                receiverAccNum = "ACC100000000003";
            } else if (lowerRec.contains("self") && accounts.size() > 1) {
                receiverAccountId = accounts.get(1).getId();
                receiverAccNum = accounts.get(1).getAccountNumber();
            }
        }

        return String.format(Locale.US,
                "{\"action\":\"TRANSFER_CONFIRMATION_REQUIRED\",\"senderAccountId\":%s,\"senderAccountNumber\":\"%s\",\"senderBalance\":%s,\"amount\":%s,\"recipient\":\"%s\",\"receiverAccountId\":%s,\"receiverAccountNumber\":\"%s\",\"requiresUserConfirmation\":true}",
                senderAccountId, senderAccNum, senderBalance,
                amt != null ? amt : "0",
                recipientStr.replace("\"", "\\\""),
                receiverAccountId != null ? receiverAccountId : "null",
                receiverAccNum);
    }

    private String detectLanguage(String text) {
        if (text.chars().anyMatch(c -> c >= 0x0C00 && c <= 0x0C7F)) return "te";
        if (text.chars().anyMatch(c -> c >= 0x0900 && c <= 0x097F)) return "hi";
        return "en";
    }

    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }
}
