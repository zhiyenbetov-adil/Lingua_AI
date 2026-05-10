package com.linguaai.content;

import com.linguaai.content.ContentDtos.CardResponse;
import com.linguaai.content.ContentDtos.CategoryResponse;
import com.linguaai.content.ContentDtos.CourseResponse;
import com.linguaai.content.ContentDtos.DeckResponse;
import com.linguaai.content.ContentDtos.LessonResponse;
import com.linguaai.content.ContentDtos.ProgressResponse;
import com.linguaai.content.ContentDtos.ReadyDialogueResponse;
import com.linguaai.user.AppUser;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ContentService {
    private final CourseCategoryRepository categories;
    private final LessonRepository lessons;
    private final LessonProgressRepository lessonProgress;
    private final FlashcardDeckRepository decks;
    private final FlashcardRepository flashcards;
    private final FlashcardReviewRepository reviews;
    private final ReadyDialogueRepository readyDialogues;

    @Transactional(readOnly = true)
    public List<CategoryResponse> categories() {
        Map<Long, Long> counts = lessons.findAll().stream()
                .collect(Collectors.groupingBy(lesson -> lesson.getCategory().getId(), Collectors.counting()));
        return categories.findAll().stream()
                .map(category -> new CategoryResponse(category.getId(), category.getSlug(), category.getTitle(), category.getLevel(),
                        category.getDescription(), counts.getOrDefault(category.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CourseResponse> courses(AppUser user) {
        Map<Long, List<Lesson>> byCategory = lessons.findAllByOrderByCategoryLevelAscSortOrderAsc().stream()
                .collect(Collectors.groupingBy(lesson -> lesson.getCategory().getId()));
        return categories.findAll().stream()
                .map(category -> new CourseResponse(category.getId(), category.getSlug(), category.getTitle(), category.getLevel(),
                        category.getDescription(), byCategory.getOrDefault(category.getId(), List.of()).stream()
                        .map(lesson -> lessonResponse(user, lesson)).toList()))
                .toList();
    }

    @Transactional(readOnly = true)
    public CourseResponse course(Long id, AppUser user) {
        CourseCategory category = categories.findById(id).orElseThrow(() -> new IllegalArgumentException("Course not found"));
        List<LessonResponse> courseLessons = lessons.findAllByOrderByCategoryLevelAscSortOrderAsc().stream()
                .filter(lesson -> lesson.getCategory().getId().equals(id))
                .map(lesson -> lessonResponse(user, lesson))
                .toList();
        return new CourseResponse(category.getId(), category.getSlug(), category.getTitle(), category.getLevel(),
                category.getDescription(), courseLessons);
    }

    @Transactional
    public LessonResponse completeLesson(Long id, AppUser user) {
        Lesson lesson = lessons.findById(id).orElseThrow(() -> new IllegalArgumentException("Lesson not found"));
        if (!lessonProgress.existsByUserAndLesson(user, lesson)) {
            lessonProgress.save(new LessonProgress(user, lesson));
        }
        return lessonResponse(user, lesson);
    }

    @Transactional(readOnly = true)
    public List<DeckResponse> decks() {
        return decks.findAll().stream()
                .map(deck -> new DeckResponse(deck.getId(), deck.getSlug(), deck.getTitle(), deck.getLevel(), deck.getDescription(),
                        flashcards.findByDeckId(deck.getId()).stream().map(this::cardResponse).toList()))
                .toList();
    }

    @Transactional
    public void reviewCard(Long id, String status, AppUser user) {
        if (!List.of("known", "repeat").contains(status)) {
            throw new IllegalArgumentException("Status must be known or repeat");
        }
        Flashcard card = flashcards.findById(id).orElseThrow(() -> new IllegalArgumentException("Flashcard not found"));
        FlashcardReview review = reviews.findByUserAndFlashcard(user, card).orElseGet(() -> new FlashcardReview(user, card, status));
        review.setStatus(status);
        reviews.save(review);
    }

    @Transactional(readOnly = true)
    public List<ReadyDialogueResponse> readyDialogues() {
        return readyDialogues.findAll().stream()
                .map(dialogue -> new ReadyDialogueResponse(dialogue.getId(), dialogue.getScenario(), dialogue.getLevel(),
                        dialogue.getTitle(), dialogue.getDialogue(), dialogue.getTranslation(), dialogue.getKeyPhrases(), dialogue.getTask()))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProgressResponse progress(AppUser user, long writingChecks, long dialogueSessions) {
        long totalLessons = lessons.count();
        long totalFlashcards = flashcards.count();
        long completedLessons = lessonProgress.countByUser(user);
        long masteredFlashcards = reviews.countByUserAndStatus(user, "known");
        int lessonScore = totalLessons == 0 ? 0 : (int) ((completedLessons * 50) / totalLessons);
        int cardScore = totalFlashcards == 0 ? 0 : (int) ((masteredFlashcards * 30) / totalFlashcards);
        int practiceScore = (int) Math.min(20, (writingChecks + dialogueSessions) * 5);
        return new ProgressResponse(completedLessons, totalLessons, masteredFlashcards, totalFlashcards, writingChecks,
                dialogueSessions, lessonScore + cardScore + practiceScore);
    }

    private LessonResponse lessonResponse(AppUser user, Lesson lesson) {
        return new LessonResponse(lesson.getId(), lesson.getCategory().getId(), lesson.getCategory().getTitle(),
                lesson.getCategory().getLevel(), lesson.getTitle(), lesson.getDescription(), lesson.getYoutubeEmbedUrl(),
                lesson.getDurationMinutes(), lessonProgress.existsByUserAndLesson(user, lesson));
    }

    private CardResponse cardResponse(Flashcard card) {
        return new CardResponse(card.getId(), card.getTerm(), card.getDefinition(), card.getExample());
    }
}
