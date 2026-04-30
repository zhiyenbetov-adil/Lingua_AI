package com.linguaai.ai;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;

public final class AiDtos {
    private AiDtos() {
    }

    public record WritingRequest(@NotBlank String title, @NotBlank @Size(min = 20) String text) {
    }

    public record WritingResponse(Long id, String title, String originalText, String correctedText, String grammarNotes,
                                  String recommendations, String level, String problemCategories,
                                  String generalAssessment, LocalDateTime createdAt) {
    }

    public record DialogueStartRequest(@NotBlank String scenario, String studentRole, String aiRole) {
    }

    public record DialogueMessageRequest(@NotBlank String message) {
    }

    public record DialogueSessionResponse(Long id, String scenario, String title, List<DialogueMessageResponse> messages) {
    }

    public record DialogueMessageResponse(Long id, String sender, String content, LocalDateTime createdAt) {
    }

    public record SupportRequest(@NotBlank String message) {
    }

    public record SupportResponse(String answer) {
    }

    public record CaseRequest(@NotBlank String level, @NotBlank String theme) {
    }

    public record CaseResponse(String title, String level, String theme, String text) {
    }

    public record FlashcardGenerateRequest(@NotBlank String level, @NotBlank String situation) {
    }

    public record GeneratedFlashcard(String term, String definition, String example) {
    }

    public record GeneratedFlashcardsResponse(String title, String level, String situation, List<GeneratedFlashcard> cards) {
    }
}
