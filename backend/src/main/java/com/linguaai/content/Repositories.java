package com.linguaai.content;

import com.linguaai.user.AppUser;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

interface CourseCategoryRepository extends JpaRepository<CourseCategory, Long> {
    Optional<CourseCategory> findBySlug(String slug);
}

interface LessonRepository extends JpaRepository<Lesson, Long> {
    List<Lesson> findAllByOrderByCategoryLevelAscSortOrderAsc();
}

interface LessonProgressRepository extends JpaRepository<LessonProgress, Long> {
    boolean existsByUserAndLesson(AppUser user, Lesson lesson);

    long countByUser(AppUser user);
}

interface FlashcardDeckRepository extends JpaRepository<FlashcardDeck, Long> {
    Optional<FlashcardDeck> findBySlug(String slug);
}

interface FlashcardRepository extends JpaRepository<Flashcard, Long> {
    List<Flashcard> findByDeckId(Long deckId);
}

interface FlashcardReviewRepository extends JpaRepository<FlashcardReview, Long> {
    Optional<FlashcardReview> findByUserAndFlashcard(AppUser user, Flashcard flashcard);

    long countByUserAndStatus(AppUser user, String status);
}

interface ReadyDialogueRepository extends JpaRepository<ReadyDialogue, Long> {
}
