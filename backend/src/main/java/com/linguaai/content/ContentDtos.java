package com.linguaai.content;

import java.util.List;

public final class ContentDtos {
    private ContentDtos() {
    }

    public record CategoryResponse(Long id, String slug, String title, String level, String description, long lessonCount) {
    }

    public record LessonResponse(Long id, Long categoryId, String categoryTitle, String level, String title, String description,
                                 String youtubeEmbedUrl, int durationMinutes, boolean completed) {
    }

    public record CourseResponse(Long id, String slug, String title, String level, String description, List<LessonResponse> lessons) {
    }

    public record DeckResponse(Long id, String slug, String title, String level, String description, List<CardResponse> cards) {
    }

    public record CardResponse(Long id, String term, String definition, String example) {
    }

    public record ReviewRequest(String status) {
    }

    public record ReadyDialogueResponse(Long id, String scenario, String level, String title, String dialogue, String translation,
                                        String keyPhrases, String task) {
    }

    public record ProgressResponse(long completedLessons, long totalLessons, long masteredFlashcards, long totalFlashcards,
                                   long writingChecks, long dialogueSessions, int overallPercent) {
    }
}
