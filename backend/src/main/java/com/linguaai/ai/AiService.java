package com.linguaai.ai;

import com.linguaai.ai.AiDtos.DialogueMessageResponse;
import com.linguaai.ai.AiDtos.DialogueSessionResponse;
import com.linguaai.ai.AiDtos.CaseResponse;
import com.linguaai.ai.AiDtos.GeneratedFlashcard;
import com.linguaai.ai.AiDtos.GeneratedFlashcardsResponse;
import com.linguaai.ai.AiDtos.WritingResponse;
import com.linguaai.user.AppUser;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AiService {
    private final GeminiService gemini;
    private final WritingCheckRepository writingChecks;
    private final DialogueSessionRepository sessions;
    private final DialogueMessageRepository messages;

    @Transactional
    public WritingResponse checkWriting(String title, String text, AppUser user) {
        String result = gemini.generate("""
                You are an English tutor. Analyze this student's essay.
                Return only these five labels in this exact order:
                Corrected text:
                Level:
                Problem categories:
                General assessment:
                Recommendations:
                Keep it general. Do not list every detailed error. Estimate the English level, provide a corrected version,
                and name broad weak categories such as grammar, vocabulary, punctuation, word choice, sentence structure,
                article use, verb tense, connectors, or inappropriate symbols.

                Essay:
                %s
                """.formatted(text));
        String corrected = section(result, "Corrected text");
        String level = section(result, "Level");
        String categories = section(result, "Problem categories");
        String assessment = section(result, "General assessment");
        String recommendations = section(result, "Recommendations");
        WritingCheck check = writingChecks.save(new WritingCheck(
                user,
                title,
                text,
                corrected,
                categories,
                recommendations));
        return new WritingResponse(check.getId(), check.getTitle(), check.getOriginalText(), check.getCorrectedText(),
                check.getGrammarNotes(), check.getRecommendations(), level, categories, assessment, check.getCreatedAt());
    }

    public List<WritingResponse> history(AppUser user) {
        return writingChecks.findTop10ByUserOrderByCreatedAtDesc(user).stream().map(this::writingResponse).toList();
    }

    @Transactional
    public DialogueSessionResponse startDialogue(String scenario, String studentRole, String aiRole, AppUser user) {
        String cleanScenario = scenario == null || scenario.isBlank() ? "Everyday English" : scenario.trim();
        String cleanStudentRole = studentRole == null || studentRole.isBlank() ? "student" : studentRole.trim();
        String cleanAiRole = aiRole == null || aiRole.isBlank() ? "conversation partner" : aiRole.trim();
        String title = cleanScenario + " practice";
        DialogueSession session = sessions.save(new DialogueSession(user,
                "%s | student role: %s | AI role: %s".formatted(cleanScenario, cleanStudentRole, cleanAiRole), title));
        String opening = gemini.generate(
                """
                Start an English role-play.
                Situation: %s
                Student role: %s
                Your AI role: %s
                Begin as the AI role with one natural, short question. Keep it useful for A1-A2 unless the situation suggests otherwise.
                """.formatted(cleanScenario, cleanStudentRole, cleanAiRole));
        messages.save(new DialogueMessage(session, "ai", opening));
        return sessionResponse(session);
    }

    @Transactional
    public DialogueSessionResponse reply(Long sessionId, String studentMessage, AppUser user) {
        DialogueSession session = sessions.findById(sessionId).orElseThrow(() -> new IllegalArgumentException("Dialogue not found"));
        if (!session.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Dialogue not found");
        }
        messages.save(new DialogueMessage(session, "student", studentMessage));
        String answer = gemini.generate("""
                You are role-playing this English situation: %s.
                The student answered: %s
                Reply naturally with one short sentence and one follow-up question. Keep it A1-A2.
                """.formatted(session.getScenario(), studentMessage));
        messages.save(new DialogueMessage(session, "ai", answer));
        return sessionResponse(session);
    }

    public long writingCount(AppUser user) {
        return writingChecks.countByUser(user);
    }

    public long dialogueCount(AppUser user) {
        return sessions.countByUser(user);
    }

    public String support(String message) {
        return gemini.generate("""
                You are LinguaAI support inside an English learning app.
                Answer only questions about this app: login, demo account, courses, writing checker, dialogue practice,
                situational cases, flashcards, progress, and how to use these learning features.
                If the question is outside the app, politely say you can only help with LinguaAI.
                Keep answers short and practical.

                User question:
                %s
                """.formatted(message));
    }

    public CaseResponse generateCase(String level, String theme) {
        String cleanLevel = level == null || level.isBlank() ? "A1" : level.trim();
        String cleanTheme = theme == null || theme.isBlank() ? "Restaurant" : theme.trim();
        String text = gemini.generate("""
                Create a lively English learning situational case.
                Level: %s
                Theme: %s
                Return only these sections:
                Story:
                Useful phrases:
                Mini task:
                Write the story in 2-4 short paragraphs, about 220-300 words total, in clear natural English.
                Useful phrases must be 5-7 short bullet-style phrases with a plain meaning.
                The mini task must be one practical exercise for the student.
                Do not return markdown headings.
                """.formatted(cleanLevel, cleanTheme));
        return new CaseResponse(cleanTheme + " case", cleanLevel, cleanTheme, text);
    }

    public GeneratedFlashcardsResponse generateFlashcards(String level, String situation) {
        String cleanLevel = level == null || level.isBlank() ? "A1" : level.trim();
        String cleanSituation = situation == null || situation.isBlank() ? "Basics" : situation.trim();
        String response = gemini.generate("""
                Create 4 English flashcards for this learner.
                Level: %s
                Situation: %s
                Return exactly 4 lines. Format each line as:
                term | definition | example
                Keep terms practical and examples short.
                """.formatted(cleanLevel, cleanSituation));
        List<GeneratedFlashcard> cards = new ArrayList<>();
        for (String line : response.split("\\R")) {
            String[] parts = line.replaceFirst("^[-*\\d.\\s]+", "").split("\\|");
            if (parts.length >= 3) {
                cards.add(new GeneratedFlashcard(parts[0].trim(), parts[1].trim(), parts[2].trim()));
            }
        }
        if (cards.size() < 4) {
            throw new IllegalStateException("Gemini did not return four valid flashcards. Please try again.");
        }
        return new GeneratedFlashcardsResponse(cleanSituation + " flashcards", cleanLevel, cleanSituation, cards.stream().limit(4).toList());
    }

    private DialogueSessionResponse sessionResponse(DialogueSession session) {
        return new DialogueSessionResponse(session.getId(), session.getScenario(), session.getTitle(),
                messages.findBySessionOrderByCreatedAtAsc(session).stream()
                        .map(message -> new DialogueMessageResponse(message.getId(), message.getSender(), message.getContent(), message.getCreatedAt()))
                        .toList());
    }

    private WritingResponse writingResponse(WritingCheck check) {
        return new WritingResponse(check.getId(), check.getTitle(), check.getOriginalText(), check.getCorrectedText(),
                check.getGrammarNotes(), check.getRecommendations(), detectLevel(check.getRecommendations(), check.getGrammarNotes()),
                check.getGrammarNotes(), generalAssessment(check.getGrammarNotes()), check.getCreatedAt());
    }

    private String section(String text, String name) {
        String lower = text.toLowerCase();
        int start = lower.indexOf(name.toLowerCase());
        if (start < 0) {
            return text.trim();
        }
        int contentStart = text.indexOf(':', start);
        int from = contentStart > 0 ? contentStart + 1 : start + name.length();
        int next = text.length();
        for (String label : List.of("Corrected text", "Level", "Problem categories", "General assessment", "Recommendations")) {
            if (label.equalsIgnoreCase(name)) {
                continue;
            }
            int labelIndex = lower.indexOf(label.toLowerCase(), from);
            if (labelIndex >= 0 && labelIndex < next) {
                next = labelIndex;
            }
        }
        return text.substring(from, next).replaceFirst("(?s)\\s+$", "").trim();
    }

    private String detectLevel(String recommendations, String categories) {
        String text = (recommendations + " " + categories).toUpperCase();
        if (text.contains("B2")) return "B2";
        if (text.contains("B1")) return "B1";
        if (text.contains("A2")) return "A2";
        return "A1-A2";
    }

    private String generalAssessment(String categories) {
        return "Main focus areas: " + categories + ". The text is checked at a general level so you can improve the whole essay, not only isolated mistakes.";
    }
}
