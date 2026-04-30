package com.linguaai.ai;

import com.linguaai.ai.AiDtos.DialogueMessageRequest;
import com.linguaai.ai.AiDtos.DialogueSessionResponse;
import com.linguaai.ai.AiDtos.DialogueStartRequest;
import com.linguaai.ai.AiDtos.CaseRequest;
import com.linguaai.ai.AiDtos.CaseResponse;
import com.linguaai.ai.AiDtos.FlashcardGenerateRequest;
import com.linguaai.ai.AiDtos.GeneratedFlashcardsResponse;
import com.linguaai.ai.AiDtos.SupportRequest;
import com.linguaai.ai.AiDtos.SupportResponse;
import com.linguaai.ai.AiDtos.WritingRequest;
import com.linguaai.ai.AiDtos.WritingResponse;
import com.linguaai.content.ContentDtos.ProgressResponse;
import com.linguaai.content.ContentService;
import com.linguaai.user.AppUser;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AiController {
    private final AiService aiService;
    private final ContentService contentService;

    @PostMapping("/writing-checks")
    public WritingResponse writing(@Valid @RequestBody WritingRequest request, @AuthenticationPrincipal AppUser user) {
        return aiService.checkWriting(request.title(), request.text(), user);
    }

    @GetMapping("/writing-checks/history")
    public List<WritingResponse> history(@AuthenticationPrincipal AppUser user) {
        return aiService.history(user);
    }

    @PostMapping("/dialogue-sessions")
    public DialogueSessionResponse start(@Valid @RequestBody DialogueStartRequest request, @AuthenticationPrincipal AppUser user) {
        return aiService.startDialogue(request.scenario(), request.studentRole(), request.aiRole(), user);
    }

    @PostMapping("/dialogue-sessions/{id}/messages")
    public DialogueSessionResponse reply(@PathVariable Long id, @Valid @RequestBody DialogueMessageRequest request,
                                         @AuthenticationPrincipal AppUser user) {
        return aiService.reply(id, request.message(), user);
    }

    @GetMapping("/progress/me")
    public ProgressResponse progress(@AuthenticationPrincipal AppUser user) {
        return contentService.progress(user, aiService.writingCount(user), aiService.dialogueCount(user));
    }

    @PostMapping("/support")
    public SupportResponse support(@Valid @RequestBody SupportRequest request) {
        return new SupportResponse(aiService.support(request.message()));
    }

    @PostMapping("/situational-cases")
    public CaseResponse caseText(@Valid @RequestBody CaseRequest request) {
        return aiService.generateCase(request.level(), request.theme());
    }

    @PostMapping("/flashcards/generate")
    public GeneratedFlashcardsResponse generateFlashcards(@Valid @RequestBody FlashcardGenerateRequest request) {
        return aiService.generateFlashcards(request.level(), request.situation());
    }
}
