package com.linguaai.ai;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestClient;

@Service
public class GeminiService {
    private static final int MAX_ATTEMPTS = 3;
    private final String apiKey;
    private final String model;
    private final RestClient restClient = RestClient.create("https://generativelanguage.googleapis.com");

    public GeminiService(@Value("${app.gemini.api-key}") String apiKey, @Value("${app.gemini.model}") String model) {
        this.apiKey = apiKey;
        this.model = model;
    }

    public String generate(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException("Gemini API key is missing. Add GEMINI_API_KEY and restart the backend.");
        }
        HttpStatusCodeException lastStatusException = null;
        Exception lastException = null;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                return requestGemini(prompt);
            } catch (HttpStatusCodeException ex) {
                if (!isRetryable(ex) || attempt == MAX_ATTEMPTS) {
                    throw new IllegalStateException("Gemini request failed: " + geminiErrorMessage(ex), ex);
                }
                lastStatusException = ex;
                sleepBeforeRetry(attempt);
            } catch (Exception ex) {
                lastException = ex;
                break;
            }
        }
        if (lastStatusException != null) {
            throw new IllegalStateException("Gemini request failed: " + geminiErrorMessage(lastStatusException), lastStatusException);
        }
        throw new IllegalStateException("Gemini request failed. Please check the API key, model, quota and network connection.", lastException);
    }

    private String requestGemini(String prompt) {
        Map<String, Object> body = Map.of("contents", List.of(Map.of("parts", List.of(Map.of("text", prompt)))));
        Map<?, ?> response = restClient.post()
                .uri("/v1beta/models/{model}:generateContent?key={key}", model, apiKey)
                .body(body)
                .retrieve()
                .body(Map.class);
        List<?> candidates = (List<?>) response.get("candidates");
        Map<?, ?> candidate = (Map<?, ?>) candidates.getFirst();
        Map<?, ?> content = (Map<?, ?>) candidate.get("content");
        List<?> parts = (List<?>) content.get("parts");
        Object text = ((Map<?, ?>) parts.getFirst()).get("text");
        if (text instanceof String value && !value.isBlank()) {
            return value;
        }
        throw new IllegalStateException("Gemini returned an empty response.");
    }

    private boolean isRetryable(HttpStatusCodeException ex) {
        int status = ex.getStatusCode().value();
        return status == 429 || status == 500 || status == 502 || status == 503 || status == 504;
    }

    private void sleepBeforeRetry(int attempt) {
        try {
            Thread.sleep(400L * attempt);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
        }
    }

    private String geminiErrorMessage(HttpStatusCodeException ex) {
        String body = ex.getResponseBodyAsString();
        if (body.contains("quota")) {
            return "quota exceeded. Please wait for the limit reset or use a key with available quota.";
        }
        if (body.contains("API key not valid")) {
            return "API key is not valid.";
        }
        if (body.contains("not found")) {
            return "model '%s' is not available for this key/API version.".formatted(model);
        }
        return "HTTP %s from Gemini.".formatted(ex.getStatusCode().value());
    }
}
