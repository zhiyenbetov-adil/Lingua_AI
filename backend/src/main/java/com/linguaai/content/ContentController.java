package com.linguaai.content;

import com.linguaai.content.ContentDtos.CategoryResponse;
import com.linguaai.content.ContentDtos.CourseResponse;
import com.linguaai.content.ContentDtos.DeckResponse;
import com.linguaai.content.ContentDtos.LessonResponse;
import com.linguaai.content.ContentDtos.ReadyDialogueResponse;
import com.linguaai.content.ContentDtos.ReviewRequest;
import com.linguaai.user.AppUser;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class ContentController {
    private final ContentService contentService;

    @GetMapping("/api/course-categories")
    public List<CategoryResponse> categories() {
        return contentService.categories();
    }

    @GetMapping("/api/courses")
    public List<CourseResponse> courses(@AuthenticationPrincipal AppUser user) {
        return contentService.courses(user);
    }

    @GetMapping("/api/courses/{id}")
    public CourseResponse course(@PathVariable Long id, @AuthenticationPrincipal AppUser user) {
        return contentService.course(id, user);
    }

    @PostMapping("/api/lessons/{id}/complete")
    public LessonResponse complete(@PathVariable Long id, @AuthenticationPrincipal AppUser user) {
        return contentService.completeLesson(id, user);
    }

    @GetMapping("/api/flashcard-decks")
    public List<DeckResponse> decks() {
        return contentService.decks();
    }

    @PostMapping("/api/flashcards/{id}/review")
    public Map<String, String> review(@PathVariable Long id, @RequestBody ReviewRequest request, @AuthenticationPrincipal AppUser user) {
        contentService.reviewCard(id, request.status(), user);
        return Map.of("status", "saved");
    }

    @GetMapping("/api/ready-dialogues")
    public List<ReadyDialogueResponse> readyDialogues() {
        return contentService.readyDialogues();
    }
}
